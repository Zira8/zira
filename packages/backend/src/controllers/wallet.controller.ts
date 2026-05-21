import type { Request, Response } from 'express';
import { prisma } from '../config/database';
import { logError } from '../utils/logger';
import type { ApiResponse, WalletTransaction } from '../types';

export async function getWallet(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) { res.status(404).json({ success: false, message: 'Wallet not found' } as ApiResponse); return; }
    res.json({ success: true, data: { wallet } } as ApiResponse);
  } catch (err) { logError('getWallet', err); res.status(500).json({ success: false, message: 'Failed to load wallet' } as ApiResponse); }
}

export async function getHistory(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;
    const [commissions, withdrawals, topups] = await Promise.all([
      prisma.commission.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      prisma.withdrawal.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      prisma.topup.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, skip, take: limit }),
    ]);
    const transactions: WalletTransaction[] = [
      ...commissions.map(c => ({ id: c.id, type: 'commission' as const, subtype: c.type, amount: Number(c.amount), status: c.status, description: c.description, createdAt: c.createdAt })),
      ...withdrawals.map(w => ({ id: w.id, type: 'withdrawal' as const, amount: Number(w.amount), status: w.status, description: 'Withdrawal request', createdAt: w.createdAt })),
      ...topups.map(t => ({ id: t.id, type: 'topup' as const, amount: Number(t.amount), status: t.status, description: `Topup via ${t.gateway}`, createdAt: t.createdAt })),
    ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const paginated = transactions.slice(0, limit);
    res.json({ success: true, data: { transactions: paginated }, pagination: { page, limit, total: transactions.length, totalPages: Math.ceil(transactions.length / limit) } } as ApiResponse);
  } catch (err) { logError('getHistory', err); res.status(500).json({ success: false, message: 'Failed to load history' } as ApiResponse); }
}

export async function getStats(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) { res.status(404).json({ success: false, message: 'Wallet not found' } as ApiResponse); return; }
    const [totalPending, totalApproved, totalWithdrawn] = await Promise.all([
      prisma.commission.aggregate({ where: { userId: user.id, status: 'PENDING' }, _sum: { amount: true } }),
      prisma.commission.aggregate({ where: { userId: user.id, status: 'APPROVED' }, _sum: { amount: true } }),
      prisma.withdrawal.aggregate({ where: { userId: user.id, status: 'PAID' }, _sum: { amount: true } }),
    ]);
    res.json({
      success: true,
      data: {
        pending: Number(wallet.pendingBalance),
        approved: Number(wallet.approvedBalance),
        totalEarned: Number(wallet.totalEarned),
        totalWithdrawn: Number(wallet.totalWithdrawn),
        pendingCommissions: Number(totalPending._sum.amount || 0),
        approvedCommissions: Number(totalApproved._sum.amount || 0),
        totalPaidWithdrawals: Number(totalWithdrawn._sum.amount || 0),
      },
    } as ApiResponse);
  } catch (err) { logError('walletStats', err); res.status(500).json({ success: false, message: 'Failed to load stats' } as ApiResponse); }
}

export async function approveCommissions(req: Request, res: Response): Promise<void> {
  try {
    const ids: string[] = req.body.ids;
    if (!Array.isArray(ids) || ids.length === 0) { res.status(400).json({ success: false, message: 'Commission IDs required' } as ApiResponse); return; }
    await prisma.$transaction(async (tx) => {
      for (const id of ids) {
        const commission = await tx.commission.findUnique({ where: { id }, include: { user: { include: { wallet: true } } } });
        if (!commission || commission.status !== 'PENDING') continue;
        await tx.commission.update({ where: { id }, data: { status: 'APPROVED' } });
        await tx.wallet.update({
          where: { userId: commission.userId },
          data: {
            pendingBalance: { decrement: commission.amount },
            approvedBalance: { increment: commission.amount },
          },
        });
      }
    });
    res.json({ success: true, message: 'Commissions approved' } as ApiResponse);
  } catch (err) { logError('approveCommissions', err); res.status(500).json({ success: false, message: 'Failed to approve commissions' } as ApiResponse); }
}
