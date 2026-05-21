import type { Request, Response } from 'express';
import { prisma } from '../config/database';
import { logError } from '../utils/logger';
import type { ApiResponse } from '../types';

export async function getDashboard(req: Request, res: Response): Promise<void> {
  try {
    const [totalUsers, activeUsers, pendingPayments, totalRevenueAgg, totalPayoutsAgg, totalMatrixUsers] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: 'ACTIVE' } }),
      prisma.topup.count({ where: { status: 'PENDING' } }),
      prisma.topup.aggregate({ where: { status: 'APPROVED' }, _sum: { amount: true } }),
      prisma.withdrawal.aggregate({ where: { status: 'PAID' }, _sum: { amount: true } }),
      prisma.matrixPosition.count({ where: { isFilled: true } }),
    ]);
    const stats = {
      totalUsers,
      activeUsers,
      pendingPayments,
      totalRevenue: Number(totalRevenueAgg._sum.amount || 0),
      totalPayouts: Number(totalPayoutsAgg._sum.amount || 0),
      totalMatrixUsers,
    };
    res.json({ success: true, data: { stats } } as ApiResponse);
  } catch (err) { logError('adminDashboard', err); res.status(500).json({ success: false, message: 'Failed to load dashboard' } as ApiResponse); }
}

export async function getUsers(req: Request, res: Response): Promise<void> {
  try {
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;
    const where: any = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.rank) where.rank = req.query.rank;
    if (req.query.q) {
      where.OR = [
        { username: { contains: req.query.q as string, mode: 'insensitive' } },
        { email: { contains: req.query.q as string, mode: 'insensitive' } },
        { fullName: { contains: req.query.q as string, mode: 'insensitive' } },
        { memberId: { contains: req.query.q as string, mode: 'insensitive' } },
        { phone: { contains: req.query.q as string, mode: 'insensitive' } },
      ];
    }
    const [users, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' }, select: { id: true, memberId: true, username: true, fullName: true, email: true, phone: true, status: true, rank: true, role: true, sponsorId: true, createdAt: true, wallet: { select: { approvedBalance: true } } } }),
      prisma.user.count({ where }),
    ]);
    res.json({ success: true, data: { users }, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } as ApiResponse);
  } catch (err) { logError('adminUsers', err); res.status(500).json({ success: false, message: 'Failed to load users' } as ApiResponse); }
}

export async function getUserDetail(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id },
      include: { wallet: true, qrProfile: true, bankDetails: true, ewalletDetails: true, matrixPositions: true, sponsored: { take: 10, select: { id: true, memberId: true, username: true, fullName: true, status: true, createdAt: true } }, commissions: { take: 10, orderBy: { createdAt: 'desc' } }, topups: { take: 10, orderBy: { createdAt: 'desc' } }, withdrawals: { take: 10, orderBy: { createdAt: 'desc' } } },
    });
    if (!user) { res.status(404).json({ success: false, message: 'User not found' } as ApiResponse); return; }
    const { password, emailVerificationToken, phoneOtp, ...safe } = user as any;
    res.json({ success: true, data: { user: safe } } as ApiResponse);
  } catch (err) { logError('adminUserDetail', err); res.status(500).json({ success: false, message: 'Failed to load user' } as ApiResponse); }
}

export async function updateUserStatus(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const user = await prisma.user.update({ where: { id }, data: { status } });
    res.json({ success: true, data: { user: { id: user.id, status: user.status } } } as ApiResponse);
  } catch (err) { logError('updateUserStatus', err); res.status(500).json({ success: false, message: 'Failed to update status' } as ApiResponse); }
}

export async function updateUserRank(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { rank } = req.body;
    const user = await prisma.user.update({ where: { id }, data: { rank } });
    res.json({ success: true, data: { user: { id: user.id, rank: user.rank } } } as ApiResponse);
  } catch (err) { logError('updateUserRank', err); res.status(500).json({ success: false, message: 'Failed to update rank' } as ApiResponse); }
}

export async function getAdminMatrix(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = req.params;
    const { getMatrixTree } = await import('../utils/matrix');
    const tree = await getMatrixTree(userId, 3);
    res.json({ success: true, data: { tree } } as ApiResponse);
  } catch (err) { logError('adminMatrix', err); res.status(500).json({ success: false, message: 'Failed to load matrix' } as ApiResponse); }
}

export async function getAllCommissions(req: Request, res: Response): Promise<void> {
  try {
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;
    const where: any = {};
    if (req.query.type) where.type = req.query.type;
    if (req.query.status) where.status = req.query.status;
    const [commissions, total] = await Promise.all([
      prisma.commission.findMany({ where, include: { user: { select: { id: true, memberId: true, username: true, fullName: true } } }, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      prisma.commission.count({ where }),
    ]);
    res.json({ success: true, data: { commissions }, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } as ApiResponse);
  } catch (err) { logError('adminCommissions', err); res.status(500).json({ success: false, message: 'Failed to load commissions' } as ApiResponse); }
}

export async function updateCommissionConfig(req: Request, res: Response): Promise<void> {
  try {
    const { directPercent, tier1Percent, tier2Percent, membershipPrice, minWithdrawal } = req.body;
    const config = await prisma.commissionConfig.findFirst();
    const updated = await prisma.commissionConfig.upsert({
      where: { id: config?.id || 'default' },
      create: { directPercent, tier1Percent, tier2Percent, membershipPrice, minWithdrawal },
      update: { directPercent, tier1Percent, tier2Percent, membershipPrice, minWithdrawal },
    });
    res.json({ success: true, data: { config: updated } } as ApiResponse);
  } catch (err) { logError('updateCommissionConfig', err); res.status(500).json({ success: false, message: 'Failed to update config' } as ApiResponse); }
}

export async function getCommissionConfig(_req: Request, res: Response): Promise<void> {
  try {
    const config = await prisma.commissionConfig.findFirst();
    res.json({ success: true, data: { config } } as ApiResponse);
  } catch (err) { logError('getCommissionConfig', err); res.status(500).json({ success: false, message: 'Failed to load config' } as ApiResponse); }
}

export async function getActivityLogs(req: Request, res: Response): Promise<void> {
  try {
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;
    const where: any = {};
    if (req.query.action) where.action = req.query.action;
    if (req.query.userId) where.userId = req.query.userId;
    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({ where, include: { user: { select: { id: true, username: true, fullName: true } } }, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      prisma.activityLog.count({ where }),
    ]);
    res.json({ success: true, data: { logs }, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } as ApiResponse);
  } catch (err) { logError('activityLogs', err); res.status(500).json({ success: false, message: 'Failed to load logs' } as ApiResponse); }
}

export async function createAnnouncement(req: Request, res: Response): Promise<void> {
  try {
    const { title, content, priority, isActive } = req.body;
    const announcement = await prisma.announcement.create({ data: { title, content, priority: priority || 0, isActive: isActive !== false } });
    res.status(201).json({ success: true, data: { announcement } } as ApiResponse);
  } catch (err) { logError('createAnnouncement', err); res.status(500).json({ success: false, message: 'Failed to create announcement' } as ApiResponse); }
}

export async function getAnnouncements(_req: Request, res: Response): Promise<void> {
  try {
    const announcements = await prisma.announcement.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data: { announcements } } as ApiResponse);
  } catch (err) { logError('getAnnouncements', err); res.status(500).json({ success: false, message: 'Failed to load announcements' } as ApiResponse); }
}

export async function updateAnnouncement(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { title, content, priority, isActive } = req.body;
    const announcement = await prisma.announcement.update({ where: { id }, data: { title, content, priority, isActive } });
    res.json({ success: true, data: { announcement } } as ApiResponse);
  } catch (err) { logError('updateAnnouncement', err); res.status(500).json({ success: false, message: 'Failed to update announcement' } as ApiResponse); }
}

export async function deleteAnnouncement(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    await prisma.announcement.delete({ where: { id } });
    res.json({ success: true, message: 'Announcement deleted' } as ApiResponse);
  } catch (err) { logError('deleteAnnouncement', err); res.status(500).json({ success: false, message: 'Failed to delete announcement' } as ApiResponse); }
}

export async function getRevenueReport(req: Request, res: Response): Promise<void> {
  try {
    const { from, to } = req.query;
    const where: any = { status: 'APPROVED' };
    if (from || to) where.createdAt = {};
    if (from) where.createdAt.gte = new Date(from as string);
    if (to) where.createdAt.lte = new Date(to as string);
    const topups = await prisma.topup.findMany({ where, orderBy: { createdAt: 'asc' } });
    const revenue = topups.map(t => ({ date: t.createdAt.toISOString().split('T')[0], amount: Number(t.amount) }));
    const total = revenue.reduce((sum, r) => sum + r.amount, 0);
    res.json({ success: true, data: { revenue, total } } as ApiResponse);
  } catch (err) { logError('revenueReport', err); res.status(500).json({ success: false, message: 'Failed to load report' } as ApiResponse); }
}

export async function getUserGrowthReport(req: Request, res: Response): Promise<void> {
  try {
    const { from, to } = req.query;
    const where: any = {};
    if (from || to) where.createdAt = {};
    if (from) where.createdAt.gte = new Date(from as string);
    if (to) where.createdAt.lte = new Date(to as string);
    const users = await prisma.user.findMany({ where, orderBy: { createdAt: 'asc' }, select: { id: true, createdAt: true } });
    const growth = users.map(u => ({ date: u.createdAt.toISOString().split('T')[0], count: 1 }));
    const total = users.length;
    res.json({ success: true, data: { growth, total } } as ApiResponse);
  } catch (err) { logError('userGrowthReport', err); res.status(500).json({ success: false, message: 'Failed to load report' } as ApiResponse); }
}
