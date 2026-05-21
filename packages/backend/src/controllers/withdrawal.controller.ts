import type { Request, Response } from 'express';
import { prisma } from '../config/database';
import { logError } from '../utils/logger';
import type { ApiResponse } from '../types';

export async function createWithdrawal(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const { amount, bankName, accountNumber, accountHolder, ewalletType, ewalletAccount } = req.body;
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { res.status(400).json({ success: false, message: 'Valid amount required' } as ApiResponse); return; }
    const config = await prisma.commissionConfig.findFirst();
    const minWithdrawal = Number(config?.minWithdrawal || 50);
    if (amt < minWithdrawal) { res.status(400).json({ success: false, message: `Minimum withdrawal is RM${minWithdrawal}` } as ApiResponse); return; }
    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet || Number(wallet.approvedBalance) < amt) {
      res.status(400).json({ success: false, message: 'Insufficient approved balance' } as ApiResponse); return;
    }
    const withdrawal = await prisma.$transaction(async (tx) => {
      const w = await tx.withdrawal.create({
        data: { userId: user.id, amount: amt, bankName, accountNumber, accountHolder, ewalletType, ewalletAccount, status: 'PENDING' },
      });
      await tx.wallet.update({ where: { userId: user.id }, data: { approvedBalance: { decrement: amt } } });
      return w;
    });
    res.status(201).json({ success: true, data: { withdrawal } } as ApiResponse);
  } catch (err) { logError('createWithdrawal', err); res.status(500).json({ success: false, message: 'Failed to create withdrawal' } as ApiResponse); }
}

export async function getMyWithdrawals(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;
    const [withdrawals, total] = await Promise.all([
      prisma.withdrawal.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      prisma.withdrawal.count({ where: { userId: user.id } }),
    ]);
    res.json({ success: true, data: { withdrawals }, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } as ApiResponse);
  } catch (err) { logError('getMyWithdrawals', err); res.status(500).json({ success: false, message: 'Failed to load withdrawals' } as ApiResponse); }
}

export async function getAllWithdrawals(req: Request, res: Response): Promise<void> {
  try {
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;
    const where: any = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.userId) where.userId = req.query.userId;
    const [withdrawals, total] = await Promise.all([
      prisma.withdrawal.findMany({ where, include: { user: { select: { id: true, memberId: true, username: true, fullName: true, email: true } } }, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      prisma.withdrawal.count({ where }),
    ]);
    res.json({ success: true, data: { withdrawals }, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } as ApiResponse);
  } catch (err) { logError('getAllWithdrawals', err); res.status(500).json({ success: false, message: 'Failed to load withdrawals' } as ApiResponse); }
}

export async function approveWithdrawal(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const admin = (req as any).user;
    const withdrawal = await prisma.withdrawal.findUnique({ where: { id } });
    if (!withdrawal || withdrawal.status !== 'PENDING') { res.status(400).json({ success: false, message: 'Invalid withdrawal status' } as ApiResponse); return; }
    const updated = await prisma.withdrawal.update({
      where: { id },
      data: { status: 'APPROVED', processedBy: admin.id, processedAt: new Date() },
    });
    res.json({ success: true, data: { withdrawal: updated } } as ApiResponse);
  } catch (err) { logError('approveWithdrawal', err); res.status(500).json({ success: false, message: 'Failed to approve withdrawal' } as ApiResponse); }
}

export async function rejectWithdrawal(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const admin = (req as any).user;
    const withdrawal = await prisma.withdrawal.findUnique({ where: { id } });
    if (!withdrawal || (withdrawal.status !== 'PENDING' && withdrawal.status !== 'APPROVED')) { res.status(400).json({ success: false, message: 'Invalid withdrawal status' } as ApiResponse); return; }
    await prisma.$transaction(async (tx) => {
      await tx.withdrawal.update({ where: { id }, data: { status: 'REJECTED', processedBy: admin.id, processedAt: new Date(), rejectionReason: reason } });
      await tx.wallet.update({ where: { userId: withdrawal.userId }, data: { approvedBalance: { increment: withdrawal.amount } } });
    });
    res.json({ success: true, message: 'Withdrawal rejected' } as ApiResponse);
  } catch (err) { logError('rejectWithdrawal', err); res.status(500).json({ success: false, message: 'Failed to reject withdrawal' } as ApiResponse); }
}

export async function markPaid(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const admin = (req as any).user;
    const withdrawal = await prisma.withdrawal.findUnique({ where: { id } });
    if (!withdrawal || withdrawal.status !== 'APPROVED') { res.status(400).json({ success: false, message: 'Withdrawal must be approved first' } as ApiResponse); return; }
    await prisma.$transaction(async (tx) => {
      await tx.withdrawal.update({ where: { id }, data: { status: 'PAID', processedBy: admin.id, processedAt: new Date() } });
      await tx.wallet.update({ where: { userId: withdrawal.userId }, data: { totalWithdrawn: { increment: withdrawal.amount } } });
    });
    res.json({ success: true, message: 'Withdrawal marked as paid' } as ApiResponse);
  } catch (err) { logError('markPaid', err); res.status(500).json({ success: false, message: 'Failed to mark as paid' } as ApiResponse); }
}
