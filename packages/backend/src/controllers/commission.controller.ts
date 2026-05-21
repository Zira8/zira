import type { Request, Response } from 'express';
import { prisma } from '../config/database';
import { calculateTotalPotential } from '../utils/commission';
import { logError } from '../utils/logger';
import type { ApiResponse } from '../types';

export async function getCommissions(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;
    const where: any = { userId: user.id };
    if (req.query.type) where.type = req.query.type;
    if (req.query.status) where.status = req.query.status;
    const [commissions, total] = await Promise.all([
      prisma.commission.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      prisma.commission.count({ where }),
    ]);
    res.json({ success: true, data: { commissions }, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } as ApiResponse);
  } catch (err) { logError('getCommissions', err); res.status(500).json({ success: false, message: 'Failed to load commissions' } as ApiResponse); }
}

export async function getSummary(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const summary = await prisma.commission.groupBy({
      by: ['type'],
      where: { userId: user.id },
      _sum: { amount: true },
      _count: { id: true },
    });
    res.json({ success: true, data: { summary } } as ApiResponse);
  } catch (err) { logError('commissionSummary', err); res.status(500).json({ success: false, message: 'Failed to load summary' } as ApiResponse); }
}

export async function getSimulation(req: Request, res: Response): Promise<void> {
  try {
    const simulation = calculateTotalPotential();
    res.json({
      success: true,
      data: {
        levels: [
          { level: 'Direct', count: 8, price: 50, rate: 13, bonus: simulation.direct, label: '8 direct users × RM50 × 13%' },
          { level: 'Tier 1', count: 64, price: 50, rate: 3, bonus: simulation.tier1, label: '64 users × RM50 × 3%' },
          { level: 'Tier 2', count: 512, price: 50, rate: 8, bonus: simulation.tier2, label: '512 users × RM50 × 8%' },
        ],
        totalPotential: simulation.total,
      },
    } as ApiResponse);
  } catch (err) { logError('simulation', err); res.status(500).json({ success: false, message: 'Failed to load simulation' } as ApiResponse); }
}

export async function getLedger(req: Request, res: Response): Promise<void> {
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
    const ledger = [...commissions.map(c => ({ ...c, entryType: 'commission' })), ...withdrawals.map(w => ({ ...w, entryType: 'withdrawal' })), ...topups.map(t => ({ ...t, entryType: 'topup' }))].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    res.json({ success: true, data: { ledger: ledger.slice(0, limit) }, pagination: { page, limit, total: ledger.length, totalPages: Math.ceil(ledger.length / limit) } } as ApiResponse);
  } catch (err) { logError('ledger', err); res.status(500).json({ success: false, message: 'Failed to load ledger' } as ApiResponse); }
}

export async function calculateForUser(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = req.params;
    const commissions = await prisma.commission.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data: { commissions } } as ApiResponse);
  } catch (err) { logError('calculateForUser', err); res.status(500).json({ success: false, message: 'Failed to calculate commissions' } as ApiResponse); }
}
