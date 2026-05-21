import type { Request, Response } from 'express';
import { prisma } from '../config/database';
import { hashPassword, comparePassword, generateAccessToken, generateRefreshToken, generateReferralCode, generateMemberId } from '../utils';
import { logInfo, logError, placeUserInMatrix } from '../utils';
import type { ApiResponse } from '../types';
import { z } from 'zod';

const registerSchema = z.object({
  fullName: z.string().min(2).max(100),
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().email(),
  phone: z.string().min(8).max(20),
  password: z.string().min(8).max(100),
  referralCode: z.string().optional(),
  bio: z.string().max(500).optional(),
  bankName: z.string().min(1).max(100),
  accountNumber: z.string().min(1).max(50),
  accountHolder: z.string().min(1).max(100),
});

const loginSchema = z.object({
  identifier: z.string().min(1),
  password: z.string().min(1),
});

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const body = registerSchema.parse(req.body);
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: body.email }, { username: body.username }, { phone: body.phone }] },
      select: { id: true, email: true, username: true, phone: true },
    });
    if (existing) {
      const errors: string[] = [];
      if (existing.email === body.email) errors.push('Email already registered');
      if (existing.username === body.username) errors.push('Username already taken');
      if (existing.phone === body.phone) errors.push('Phone number already registered');
      res.status(409).json({ success: false, message: 'Account already exists', errors } as ApiResponse);
      return;
    }
    let sponsorId: string | null = null;
    if (body.referralCode) {
      const sponsor = await prisma.user.findUnique({ where: { referralCode: body.referralCode }, select: { id: true } });
      if (sponsor) sponsorId = sponsor.id;
    }
    const hashed = await hashPassword(body.password);
    const memberId = await generateMemberId();
    const referralCode = await generateReferralCode();
    const user = await prisma.user.create({
      data: {
        memberId,
        username: body.username,
        email: body.email,
        phone: body.phone,
        password: hashed,
        fullName: body.fullName,
        bio: body.bio,
        referralCode,
        sponsorId,
        emailVerificationToken: crypto.randomUUID(),
        phoneOtp: Math.floor(100000 + Math.random() * 900000).toString(),
      },
    });
    await prisma.wallet.create({ data: { userId: user.id } });
    await prisma.qRProfile.create({ data: { userId: user.id } });
    await prisma.bankDetail.create({
      data: {
        userId: user.id,
        bankName: body.bankName,
        accountNumber: body.accountNumber,
        accountHolder: body.accountHolder,
      },
    });
    if (sponsorId) {
      await prisma.referral.create({
        data: { referrerId: sponsorId, referredId: user.id, level: 1 },
      });
      try { await placeUserInMatrix(user.id, sponsorId); } catch (e) { logError('Matrix placement failed', e); }
    }
    await logActivity(user.id, 'REGISTER', 'User', user.id, req);
    const accessToken = generateAccessToken({ userId: user.id, email: user.email, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email, role: user.role });
    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user: sanitizeUser(user), accessToken, refreshToken },
    } as ApiResponse);
  } catch (err: any) {
    logError('Registration failed', err);
    if (err instanceof z.ZodError) {
      res.status(400).json({ success: false, message: 'Validation failed', errors: err.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`) } as ApiResponse);
      return;
    }
    res.status(500).json({ success: false, message: 'Registration failed' } as ApiResponse);
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const body = loginSchema.parse(req.body);
    const user = await prisma.user.findFirst({
      where: { OR: [{ email: body.identifier }, { username: body.identifier }] },
      include: { wallet: true, qrProfile: true, bankDetails: true, ewalletDetails: true },
    });
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid credentials' } as ApiResponse);
      return;
    }
    const valid = await comparePassword(body.password, user.password);
    if (!valid) {
      res.status(401).json({ success: false, message: 'Invalid credentials' } as ApiResponse);
      return;
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), lastLoginIp: req.ip || '' },
    });
    const accessToken = generateAccessToken({ userId: user.id, email: user.email, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email, role: user.role });
    await logActivity(user.id, 'LOGIN', 'User', user.id, req);
    res.json({
      success: true,
      data: { user: sanitizeUser(user), accessToken, refreshToken },
    } as ApiResponse);
  } catch (err: any) {
    logError('Login failed', err);
    res.status(500).json({ success: false, message: 'Login failed' } as ApiResponse);
  }
}

export async function refresh(req: Request, res: Response): Promise<void> {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) { res.status(400).json({ success: false, message: 'Refresh token required' } as ApiResponse); return; }
    const { verifyRefreshToken } = await import('../utils/jwt');
    const decoded = verifyRefreshToken(refreshToken);
    const user = await prisma.user.findUnique({ where: { id: decoded.userId }, select: { id: true, email: true, role: true } });
    if (!user) { res.status(401).json({ success: false, message: 'Invalid refresh token' } as ApiResponse); return; }
    const accessToken = generateAccessToken({ userId: user.id, email: user.email, role: user.role });
    res.json({ success: true, data: { accessToken } } as ApiResponse);
  } catch { res.status(401).json({ success: false, message: 'Invalid refresh token' } as ApiResponse); }
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true } });
    if (!user) { res.status(404).json({ success: false, message: 'User not found' } as ApiResponse); return; }
    const token = crypto.randomUUID();
    await prisma.user.update({ where: { id: user.id }, data: { emailVerificationToken: token } });
    res.json({ success: true, message: 'Password reset token generated', data: { token } } as ApiResponse);
  } catch { res.status(500).json({ success: false, message: 'Failed to process request' } as ApiResponse); }
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  try {
    const { token, password } = req.body;
    if (!token || !password || password.length < 8) {
      res.status(400).json({ success: false, message: 'Token and valid password required' } as ApiResponse); return;
    }
    const user = await prisma.user.findFirst({ where: { emailVerificationToken: token }, select: { id: true } });
    if (!user) { res.status(400).json({ success: false, message: 'Invalid or expired token' } as ApiResponse); return; }
    const hashed = await hashPassword(password);
    await prisma.user.update({ where: { id: user.id }, data: { password: hashed, emailVerificationToken: null } });
    res.json({ success: true, message: 'Password reset successful' } as ApiResponse);
  } catch { res.status(500).json({ success: false, message: 'Failed to reset password' } as ApiResponse); }
}

export async function verifyEmail(req: Request, res: Response): Promise<void> {
  try {
    const { token } = req.body;
    const user = await prisma.user.findFirst({ where: { emailVerificationToken: token }, select: { id: true } });
    if (!user) { res.status(400).json({ success: false, message: 'Invalid or expired token' } as ApiResponse); return; }
    await prisma.user.update({ where: { id: user.id }, data: { isEmailVerified: true, emailVerificationToken: null } });
    res.json({ success: true, message: 'Email verified successfully' } as ApiResponse);
  } catch { res.status(500).json({ success: false, message: 'Failed to verify email' } as ApiResponse); }
}

export async function verifyPhone(req: Request, res: Response): Promise<void> {
  try {
    const { otp } = req.body;
    const user = await prisma.user.findFirst({ where: { phoneOtp: otp }, select: { id: true } });
    if (!user) { res.status(400).json({ success: false, message: 'Invalid OTP' } as ApiResponse); return; }
    await prisma.user.update({ where: { id: user.id }, data: { isPhoneVerified: true, phoneOtp: null } });
    res.json({ success: true, message: 'Phone verified successfully' } as ApiResponse);
  } catch { res.status(500).json({ success: false, message: 'Failed to verify phone' } as ApiResponse); }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  res.json({ success: true, message: 'Logged out successfully' } as ApiResponse);
}

export async function getMe(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    if (!user) { res.status(401).json({ success: false, message: 'Not authenticated' } as ApiResponse); return; }
    const fresh = await prisma.user.findUnique({
      where: { id: user.id },
      include: { wallet: true, qrProfile: true, bankDetails: true, ewalletDetails: true },
    });
    res.json({ success: true, data: { user: sanitizeUser(fresh || user) } } as ApiResponse);
  } catch { res.status(500).json({ success: false, message: 'Failed to get profile' } as ApiResponse); }
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const { fullName, bio, whatsapp, profilePicture } = req.body;
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { fullName, bio, whatsapp, profilePicture },
      include: { wallet: true, qrProfile: true, bankDetails: true, ewalletDetails: true },
    });
    await logActivity(user.id, 'UPDATE_PROFILE', 'User', user.id, req);
    res.json({ success: true, data: { user: sanitizeUser(updated) } } as ApiResponse);
  } catch { res.status(500).json({ success: false, message: 'Failed to update profile' } as ApiResponse); }
}

function sanitizeUser(user: any) {
  const { password, emailVerificationToken, phoneOtp, ...rest } = user;
  return rest;
}

async function logActivity(userId: string | null, action: string, entityType: string, entityId: string, req: Request) {
  try {
    await prisma.activityLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        ipAddress: req.ip || '',
        userAgent: req.headers['user-agent'] || '',
      },
    });
  } catch { /* ignore */ }
}
