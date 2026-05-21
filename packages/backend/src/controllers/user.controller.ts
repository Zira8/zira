import type { Request, Response } from 'express';
import { prisma } from '../config/database';
import { logError } from '../utils/logger';
import type { ApiResponse } from '../types';

export async function getMe(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const fresh = await prisma.user.findUnique({
      where: { id: user.id },
      include: { wallet: true, qrProfile: true, bankDetails: true, ewalletDetails: true, matrixPositions: true },
    });
    if (!fresh) { res.status(404).json({ success: false, message: 'User not found' } as ApiResponse); return; }
    const { password, emailVerificationToken, phoneOtp, ...safe } = fresh as any;
    res.json({ success: true, data: { user: safe } } as ApiResponse);
  } catch (err) { logError('getMe', err); res.status(500).json({ success: false, message: 'Failed to load profile' } as ApiResponse); }
}

export async function updateMe(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const { fullName, bio, whatsapp, profilePicture } = req.body;
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { fullName, bio, whatsapp, profilePicture },
      include: { wallet: true, qrProfile: true, bankDetails: true, ewalletDetails: true },
    });
    const { password, emailVerificationToken, phoneOtp, ...safe } = updated as any;
    res.json({ success: true, data: { user: safe } } as ApiResponse);
  } catch (err) { logError('updateMe', err); res.status(500).json({ success: false, message: 'Failed to update profile' } as ApiResponse); }
}

export async function updateBank(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const { bankName, accountNumber, accountHolder } = req.body;
    const bank = await prisma.bankDetail.upsert({
      where: { userId: user.id },
      create: { userId: user.id, bankName, accountNumber, accountHolder },
      update: { bankName, accountNumber, accountHolder },
    });
    res.json({ success: true, data: { bankDetail: bank } } as ApiResponse);
  } catch (err) { logError('updateBank', err); res.status(500).json({ success: false, message: 'Failed to update bank details' } as ApiResponse); }
}

export async function addEwallet(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const { walletType, accountNumber } = req.body;
    const ewallet = await prisma.eWalletDetail.create({
      data: { userId: user.id, walletType, accountNumber, isPrimary: false },
    });
    res.status(201).json({ success: true, data: { ewallet } } as ApiResponse);
  } catch (err) { logError('addEwallet', err); res.status(500).json({ success: false, message: 'Failed to add e-wallet' } as ApiResponse); }
}

export async function removeEwallet(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const { id } = req.params;
    await prisma.eWalletDetail.deleteMany({ where: { id, userId: user.id } });
    res.json({ success: true, message: 'E-wallet removed' } as ApiResponse);
  } catch (err) { logError('removeEwallet', err); res.status(500).json({ success: false, message: 'Failed to remove e-wallet' } as ApiResponse); }
}

export async function getLeaderboard(_req: Request, res: Response): Promise<void> {
  try {
    const topEarners = await prisma.user.findMany({
      orderBy: { wallet: { totalEarned: 'desc' } },
      take: 50,
      select: { id: true, memberId: true, username: true, fullName: true, profilePicture: true, rank: true, wallet: { select: { totalEarned: true } } },
    });
    const topReferrers = await prisma.user.findMany({
      orderBy: { sponsored: { _count: 'desc' } },
      take: 50,
      select: { id: true, memberId: true, username: true, fullName: true, profilePicture: true, rank: true, _count: { select: { sponsored: true } } },
    });
    res.json({ success: true, data: { topEarners, topReferrers } } as ApiResponse);
  } catch (err) { logError('getLeaderboard', err); res.status(500).json({ success: false, message: 'Failed to load leaderboard' } as ApiResponse); }
}

export async function searchUsers(req: Request, res: Response): Promise<void> {
  try {
    const q = (req.query.q as string) || '';
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;
    const where: any = {};
    if (q) {
      where.OR = [
        { username: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { fullName: { contains: q, mode: 'insensitive' } },
        { memberId: { contains: q, mode: 'insensitive' } },
      ];
    }
    const [users, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' }, select: { id: true, memberId: true, username: true, fullName: true, email: true, phone: true, status: true, rank: true, createdAt: true } }),
      prisma.user.count({ where }),
    ]);
    res.json({ success: true, data: { users }, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } as ApiResponse);
  } catch (err) { logError('searchUsers', err); res.status(500).json({ success: false, message: 'Failed to search users' } as ApiResponse); }
}
