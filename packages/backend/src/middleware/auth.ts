import { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/database';
import { ApiResponse, AppError, AuthenticatedUser } from '../types';
import { verifyToken, isAdminRole } from '../utils/jwt';
import { isTokenBlacklisted } from '../services/auth.service';

const toAuthenticatedUser = (user: AuthenticatedUser): AuthenticatedUser => user;

export const authenticate = async (req: Request, _res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    const header = req.header('Authorization');
    if (!header?.startsWith('Bearer ')) {
      throw new AppError('Authorization token is required', 401);
    }

    const token = header.slice(7).trim();
    if (isTokenBlacklisted(token)) {
      throw new AppError('Token has been revoked', 401);
    }
    const payload = verifyToken(token, 'access');

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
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
      },
    });

    if (!user) {
      throw new AppError('Authenticated user not found', 401);
    }

    req.user = toAuthenticatedUser(user);
    next();
  } catch (error) {
    next(error);
  }
};

export const requireAdmin = (req: Request, _res: Response<ApiResponse>, next: NextFunction): void => {
  if (!req.user || !isAdminRole(req.user.role)) {
    next(new AppError('Admin access required', 403));
    return;
  }
  next();
};
