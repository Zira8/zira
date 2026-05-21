import type { Request, Response } from 'express';
import { prisma } from '../config/database';
import { logError, logInfo } from '../utils/logger';
import type { ApiResponse } from '../types';

export async function createTopup(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const { amount, gateway } = req.body;
    const amt = parseFloat(amount);
    const config = await prisma.commissionConfig.findFirst();
    const minTopup = Number(config?.membershipPrice || 50);
    if (!amt || amt < minTopup) { res.status(400).json({ success: false, message: `Minimum topup is RM${minTopup}` } as ApiResponse); return; }
    const topup = await prisma.topup.create({
      data: { userId: user.id, amount: amt, gateway, status: 'PENDING' },
    });
    res.status(201).json({ success: true, data: { topup } } as ApiResponse);
  } catch (err) { logError('createTopup', err); res.status(500).json({ success: false, message: 'Failed to create topup' } as ApiResponse); }
}

export async function uploadReceipt(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const { topupId } = req.body;
    if (!req.file) { res.status(400).json({ success: false, message: 'Receipt image required' } as ApiResponse); return; }
    const receiptUrl = `/uploads/${req.file.filename}`;
    const topup = await prisma.topup.update({
      where: { id: topupId, userId: user.id },
      data: { receiptUrl, gateway: 'MANUAL' },
    });
    res.json({ success: true, data: { topup, receiptUrl } } as ApiResponse);
  } catch (err) { logError('uploadReceipt', err); res.status(500).json({ success: false, message: 'Failed to upload receipt' } as ApiResponse); }
}

export async function getMyPayments(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;
    const [payments, total] = await Promise.all([
      prisma.payment.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      prisma.payment.count({ where: { userId: user.id } }),
    ]);
    const [topups, topupTotal] = await Promise.all([
      prisma.topup.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      prisma.topup.count({ where: { userId: user.id } }),
    ]);
    res.json({ success: true, data: { payments, topups }, pagination: { page, limit, total: total + topupTotal, totalPages: Math.ceil((total + topupTotal) / limit) } } as ApiResponse);
  } catch (err) { logError('getMyPayments', err); res.status(500).json({ success: false, message: 'Failed to load payments' } as ApiResponse); }
}

export async function getAllPayments(req: Request, res: Response): Promise<void> {
  try {
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;
    const where: any = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.gateway) where.gateway = req.query.gateway;
    const [topups, total] = await Promise.all([
      prisma.topup.findMany({ where, include: { user: { select: { id: true, memberId: true, username: true, fullName: true, email: true } } }, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      prisma.topup.count({ where }),
    ]);
    res.json({ success: true, data: { topups }, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } as ApiResponse);
  } catch (err) { logError('getAllPayments', err); res.status(500).json({ success: false, message: 'Failed to load payments' } as ApiResponse); }
}

async function distributeCommissions(topupId: string, userId: string, amount: number) {
  const { calculateDirectBonus, calculateTier1Bonus, calculateTier2Bonus } = await import('../utils/commission');
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { sponsorId: true } });
  if (!user || !user.sponsorId) return;
  const directBonus = calculateDirectBonus(amount);
  await prisma.commission.create({
    data: { userId: user.sponsorId, type: 'DIRECT', amount: directBonus, sourceUserId: userId, sourceTopupId: topupId, description: `Direct referral bonus from ${userId}`, status: 'PENDING' },
  });
  await prisma.wallet.update({ where: { userId: user.sponsorId }, data: { pendingBalance: { increment: directBonus }, totalEarned: { increment: directBonus } } });
  const tier1 = await prisma.user.findUnique({ where: { id: user.sponsorId }, select: { sponsorId: true } });
  if (tier1?.sponsorId) {
    const tier1Bonus = calculateTier1Bonus(amount);
    await prisma.commission.create({
      data: { userId: tier1.sponsorId, type: 'TIER1', amount: tier1Bonus, sourceUserId: userId, sourceTopupId: topupId, description: `Tier 1 bonus from ${userId}`, status: 'PENDING' },
    });
    await prisma.wallet.update({ where: { userId: tier1.sponsorId }, data: { pendingBalance: { increment: tier1Bonus }, totalEarned: { increment: tier1Bonus } } });
    const tier2 = await prisma.user.findUnique({ where: { id: tier1.sponsorId }, select: { sponsorId: true } });
    if (tier2?.sponsorId) {
      const tier2Bonus = calculateTier2Bonus(amount);
      await prisma.commission.create({
        data: { userId: tier2.sponsorId, type: 'TIER2', amount: tier2Bonus, sourceUserId: userId, sourceTopupId: topupId, description: `Tier 2 bonus from ${userId}`, status: 'PENDING' },
      });
      await prisma.wallet.update({ where: { userId: tier2.sponsorId }, data: { pendingBalance: { increment: tier2Bonus }, totalEarned: { increment: tier2Bonus } } });
    }
  }
}

export async function approvePayment(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const admin = (req as any).user;
    const topup = await prisma.topup.findUnique({ where: { id }, include: { user: true } });
    if (!topup || topup.status !== 'PENDING') { res.status(400).json({ success: false, message: 'Invalid payment status' } as ApiResponse); return; }
    await prisma.$transaction(async (tx) => {
      await tx.topup.update({ where: { id }, data: { status: 'APPROVED', approvedBy: admin.id, approvedAt: new Date() } });
      await tx.user.update({ where: { id: topup.userId }, data: { status: 'ACTIVE' } });
      await tx.payment.create({
        data: { userId: topup.userId, amount: topup.amount, gateway: topup.gateway, status: 'COMPLETED', transactionId: topup.transactionId, description: 'Topup approved' },
      });
    });
    await distributeCommissions(topup.id, topup.userId, Number(topup.amount));
    res.json({ success: true, message: 'Payment approved and commissions distributed' } as ApiResponse);
  } catch (err) { logError('approvePayment', err); res.status(500).json({ success: false, message: 'Failed to approve payment' } as ApiResponse); }
}

export async function rejectPayment(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const admin = (req as any).user;
    const topup = await prisma.topup.findUnique({ where: { id } });
    if (!topup || topup.status !== 'PENDING') { res.status(400).json({ success: false, message: 'Invalid payment status' } as ApiResponse); return; }
    await prisma.topup.update({ where: { id }, data: { status: 'REJECTED', approvedBy: admin.id, approvedAt: new Date(), rejectionReason: reason } });
    res.json({ success: true, message: 'Payment rejected' } as ApiResponse);
  } catch (err) { logError('rejectPayment', err); res.status(500).json({ success: false, message: 'Failed to reject payment' } as ApiResponse); }
}

export async function toyyibpayCreate(_req: Request, res: Response): Promise<void> {
  res.status(501).json({ success: false, message: 'ToyyibPay integration not configured' } as ApiResponse);
}
export async function toyyibpayCallback(req: Request, res: Response): Promise<void> {
  logInfo('ToyyibPay callback', req.body);
  res.json({ success: true } as ApiResponse);
}
export async function billplzCreate(_req: Request, res: Response): Promise<void> {
  res.status(501).json({ success: false, message: 'Billplz integration not configured' } as ApiResponse);
}
export async function billplzCallback(req: Request, res: Response): Promise<void> {
  logInfo('Billplz callback', req.body);
  res.json({ success: true } as ApiResponse);
}
export async function stripeCreate(_req: Request, res: Response): Promise<void> {
  res.status(501).json({ success: false, message: 'Stripe integration not configured' } as ApiResponse);
}
export async function stripeWebhook(req: Request, res: Response): Promise<void> {
  logInfo('Stripe webhook', req.body);
  res.json({ success: true } as ApiResponse);
}
