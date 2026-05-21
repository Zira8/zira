import crypto from 'crypto';
import { Prisma, User, UserStatus } from '@prisma/client';
import { prisma } from '../config/database';
import { env } from '../config/env';
import { AppError, AuthenticatedUser } from '../types';
import { comparePassword, hashPassword } from '../utils/bcrypt';
import { generateMemberId } from '../utils/generateMemberId';
import { generateReferralCode } from '../utils/generateReferralCode';
import { generateAccessToken, generateRefreshToken, verifyToken } from '../utils/jwt';
import { findFirstAvailableSlot } from '../utils/matrix';

type DbClient = typeof prisma | Prisma.TransactionClient;

export interface RegisterInput {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  referralCode?: string;
  profilePicture?: string;
  bio?: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface LoginInput {
  identifier: string;
  password: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: AuthenticatedUser;
  tokens: AuthTokens;
}

const tokenBlacklist = new Set<string>();

export const isTokenBlacklisted = (token: string): boolean => tokenBlacklist.has(token);

const publicUserSelect = {
  id: true,
  memberId: true,
  username: true,
  email: true,
  phone: true,
  fullName: true,
  profilePicture: true,
  bio: true,
  whatsapp: true,
  referralCode: true,
  sponsorId: true,
  role: true,
  status: true,
  rank: true,
  isEmailVerified: true,
  isPhoneVerified: true,
  lastLoginAt: true,
  lastLoginIp: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

const tokenUserSelect = {
  id: true,
  email: true,
  role: true,
} satisfies Prisma.UserSelect;

const normalizeEmail = (email: string): string => email.trim().toLowerCase();
const normalizeUsername = (username: string): string => username.trim().toLowerCase();
const normalizePhone = (phone: string): string => phone.trim();
const makeToken = (): string => crypto.randomBytes(32).toString('hex');
const makeOtp = (): string => Math.floor(100000 + Math.random() * 900000).toString();

const createTokens = (user: Pick<AuthenticatedUser, 'id' | 'email' | 'role'>): AuthTokens => ({
  accessToken: generateAccessToken(user),
  refreshToken: generateRefreshToken(user),
});

const toPublicUser = async (userId: string, client: DbClient = prisma): Promise<AuthenticatedUser> => {
  const user = await client.user.findUnique({ where: { id: userId }, select: publicUserSelect });
  if (!user) throw new AppError('User not found', 404);
  return user;
};

const assertUniqueIdentity = async (email: string, username: string, phone: string): Promise<void> => {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }, { phone }] },
    select: { email: true, username: true, phone: true },
  });

  if (!existing) return;
  const errors: string[] = [];
  if (existing.email === email) errors.push('Email is already registered');
  if (existing.username === username) errors.push('Username is already registered');
  if (existing.phone === phone) errors.push('Phone is already registered');
  throw new AppError('Duplicate registration details', 409, errors);
};

const ensureSponsorPosition = async (sponsorId: string, client: Prisma.TransactionClient): Promise<void> => {
  const existing = await client.matrixPosition.findFirst({ where: { userId: sponsorId } });
  if (!existing) {
    const count = await client.matrixPosition.count({ where: { parentId: null, level: 1 } });
    await client.matrixPosition.create({ data: { userId: sponsorId, level: 1, position: count + 1 } });
  }
};

const createMatrixPosition = async (userId: string, sponsorId: string | null, client: Prisma.TransactionClient): Promise<void> => {
  if (!sponsorId) {
    const count = await client.matrixPosition.count({ where: { parentId: null, level: 1 } });
    await client.matrixPosition.create({ data: { userId, level: 1, position: count + 1 } });
    return;
  }

  await ensureSponsorPosition(sponsorId, client);
  const slot = await findFirstAvailableSlot(sponsorId, client);
  await client.matrixPosition.create({ data: { userId, level: slot.level, position: slot.position, parentId: slot.parentId } });
};

export const authService = {
  async register(input: RegisterInput): Promise<AuthResult> {
    const email = normalizeEmail(input.email);
    const username = normalizeUsername(input.username);
    const phone = normalizePhone(input.phone);

    await assertUniqueIdentity(email, username, phone);

    const result = await prisma.$transaction(async (tx) => {
      const sponsor = input.referralCode
        ? await tx.user.findUnique({ where: { referralCode: input.referralCode.trim().toUpperCase() }, select: { id: true } })
        : null;

      if (input.referralCode && !sponsor) {
        throw new AppError('Invalid referral code', 400);
      }

      const user = await tx.user.create({
        data: {
          memberId: await generateMemberId(tx),
          username,
          email,
          phone,
          password: await hashPassword(input.password),
          fullName: input.fullName.trim(),
          profilePicture: input.profilePicture?.trim() || undefined,
          bio: input.bio?.trim() || undefined,
          referralCode: await generateReferralCode(tx),
          sponsorId: sponsor?.id,
          emailVerificationToken: makeToken(),
          phoneOtp: makeOtp(),
        },
        select: tokenUserSelect,
      });

      await createMatrixPosition(user.id, sponsor?.id ?? null, tx);

      if (sponsor) {
        await tx.referral.create({ data: { referrerId: sponsor.id, referredId: user.id, level: 1 } });
      }

      await tx.wallet.create({ data: { userId: user.id } });
      await tx.qRProfile.create({
        data: {
          userId: user.id,
          qrTargetUrl: `${env.FRONTEND_URL}/register?ref=${encodeURIComponent((await tx.user.findUniqueOrThrow({ where: { id: user.id }, select: { referralCode: true } })).referralCode)}`,
        },
      });
      await tx.bankDetail.create({
        data: {
          userId: user.id,
          bankName: input.bankName.trim(),
          accountNumber: input.accountNumber.trim(),
          accountHolder: input.accountHolder.trim(),
        },
      });
      await tx.activityLog.create({
        data: {
          userId: user.id,
          action: 'AUTH_REGISTER',
          entityType: 'User',
          entityId: user.id,
          ipAddress: input.ipAddress,
          userAgent: input.userAgent,
        },
      });

      return user;
    });

    const user = await toPublicUser(result.id);
    return { user, tokens: createTokens(result as Pick<AuthenticatedUser, 'id' | 'email' | 'role'>) };
  },

  async login(input: LoginInput): Promise<AuthResult> {
    const identifier = input.identifier.trim().toLowerCase();
    const user = await prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { username: identifier }] },
    });

    if (!user || !(await comparePassword(input.password, user.password))) {
      throw new AppError('Invalid credentials', 401);
    }

    const blockedStatuses: UserStatus[] = [UserStatus.SUSPENDED, UserStatus.BANNED, UserStatus.INACTIVE];
    if (blockedStatuses.includes(user.status)) {
      throw new AppError('Account is not permitted to login', 403);
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date(), lastLoginIp: input.ipAddress } });
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'AUTH_LOGIN',
        entityType: 'User',
        entityId: user.id,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
      },
    });

    const publicUser = await toPublicUser(user.id);
    return { user: publicUser, tokens: createTokens(publicUser) };
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const payload = verifyToken(refreshToken, 'refresh');
    const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: tokenUserSelect });
    if (!user) throw new AppError('User not found', 401);
    return createTokens(user as Pick<AuthenticatedUser, 'id' | 'email' | 'role'>);
  },

  async forgotPassword(emailOrUsername: string): Promise<{ resetToken: string }> {
    const identifier = emailOrUsername.trim().toLowerCase();
    const user = await prisma.user.findFirst({ where: { OR: [{ email: identifier }, { username: identifier }] }, select: { id: true } });
    if (!user) throw new AppError('User not found', 404);

    const resetToken = makeToken();
    await prisma.user.update({ where: { id: user.id }, data: { emailVerificationToken: resetToken } });
    await prisma.activityLog.create({ data: { userId: user.id, action: 'AUTH_FORGOT_PASSWORD', entityType: 'User', entityId: user.id } });
    return { resetToken };
  },

  async resetPassword(token: string, password: string): Promise<void> {
    const user = await prisma.user.findFirst({ where: { emailVerificationToken: token }, select: { id: true } });
    if (!user) throw new AppError('Invalid or expired reset token', 400);

    await prisma.user.update({ where: { id: user.id }, data: { password: await hashPassword(password), emailVerificationToken: null } });
    await prisma.activityLog.create({ data: { userId: user.id, action: 'AUTH_RESET_PASSWORD', entityType: 'User', entityId: user.id } });
  },

  async verifyEmail(token: string): Promise<void> {
    const user = await prisma.user.findFirst({ where: { emailVerificationToken: token }, select: { id: true } });
    if (!user) throw new AppError('Invalid email verification token', 400);

    await prisma.user.update({ where: { id: user.id }, data: { isEmailVerified: true, emailVerificationToken: null } });
    await prisma.activityLog.create({ data: { userId: user.id, action: 'AUTH_VERIFY_EMAIL', entityType: 'User', entityId: user.id } });
  },

  async verifyPhone(userId: string, otp: string): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, phoneOtp: true } });
    if (!user || user.phoneOtp !== otp.trim()) throw new AppError('Invalid phone OTP', 400);

    await prisma.user.update({ where: { id: user.id }, data: { isPhoneVerified: true, phoneOtp: null } });
    await prisma.activityLog.create({ data: { userId: user.id, action: 'AUTH_VERIFY_PHONE', entityType: 'User', entityId: user.id } });
  },

  async logout(token: string | undefined, userId?: string): Promise<void> {
    if (token) tokenBlacklist.add(token);
    if (userId) {
      await prisma.activityLog.create({ data: { userId, action: 'AUTH_LOGOUT', entityType: 'User', entityId: userId } });
    }
  },

  async getMe(userId: string): Promise<Omit<User, 'password'> | null> {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        ...publicUserSelect,
        wallet: true,
        bankDetails: true,
        ewalletDetails: true,
        qrProfile: true,
        sponsor: { select: { id: true, memberId: true, username: true, fullName: true, referralCode: true } },
        sponsored: { select: { id: true, memberId: true, username: true, fullName: true, createdAt: true } },
      },
    }) as Promise<Omit<User, 'password'> | null>;
  },

  async updateProfile(userId: string, data: { fullName?: string; bio?: string; whatsapp?: string; profilePicture?: string }): Promise<AuthenticatedUser> {
    await prisma.user.update({
      where: { id: userId },
      data: {
        fullName: data.fullName?.trim(),
        bio: data.bio?.trim(),
        whatsapp: data.whatsapp?.trim(),
        profilePicture: data.profilePicture?.trim(),
      },
    });
    await prisma.activityLog.create({ data: { userId, action: 'AUTH_UPDATE_PROFILE', entityType: 'User', entityId: userId } });
    return toPublicUser(userId);
  },
};
