import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { prisma } from '../config/database';
import type { ApiResponse } from '../types';

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'Authentication required' } as ApiResponse);
      return;
    }
    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { wallet: true, qrProfile: true, bankDetails: true, ewalletDetails: true },
    });
    if (!user || user.status === 'BANNED' || user.status === 'SUSPENDED') {
      res.status(401).json({ success: false, message: 'User not found or account restricted' } as ApiResponse);
      return;
    }
    (req as any).user = user;
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid or expired token' } as ApiResponse);
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const user = (req as any).user;
  if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
    res.status(403).json({ success: false, message: 'Admin access required' } as ApiResponse);
    return;
  }
  next();
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction): void {
  const user = (req as any).user;
  if (!user || user.role !== 'SUPER_ADMIN') {
    res.status(403).json({ success: false, message: 'Super admin access required' } as ApiResponse);
    return;
  }
  next();
}
