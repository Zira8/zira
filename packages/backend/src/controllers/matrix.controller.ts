import type { Request, Response } from 'express';
import { prisma } from '../config/database';
import { getMatrixTree, getMatrixStats, getDownlineCount, getDirectReferrals } from '../utils/matrix';
import { logError } from '../utils/logger';
import type { ApiResponse } from '../types';

export async function getMyMatrix(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const positions = await prisma.matrixPosition.findMany({
      where: { userId: user.id },
      include: { parent: { include: { user: { select: { id: true, username: true, fullName: true } } } }, children: { include: { user: { select: { id: true, memberId: true, username: true, fullName: true, profilePicture: true, rank: true, status: true } } } } },
      orderBy: { level: 'asc' },
    });
    res.json({ success: true, data: { positions } } as ApiResponse);
  } catch (err) { logError('getMyMatrix', err); res.status(500).json({ success: false, message: 'Failed to load matrix' } as ApiResponse); }
}

export async function getTree(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = req.params;
    const depth = Math.min(parseInt(req.query.depth as string || '3', 10), 5);
    const tree = await getMatrixTree(userId, depth);
    res.json({ success: true, data: { tree } } as ApiResponse);
  } catch (err) { logError('getTree', err); res.status(500).json({ success: false, message: 'Failed to load matrix tree' } as ApiResponse); }
}

export async function getDownline(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const skip = (page - 1) * limit;
    const where = { sponsorId: user.id };
    const [downline, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' }, select: { id: true, memberId: true, username: true, fullName: true, email: true, phone: true, status: true, rank: true, profilePicture: true, createdAt: true } }),
      prisma.user.count({ where }),
    ]);
    res.json({ success: true, data: { downline }, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } as ApiResponse);
  } catch (err) { logError('getDownline', err); res.status(500).json({ success: false, message: 'Failed to load downline' } as ApiResponse); }
}

export async function getStats(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const stats = await getMatrixStats(user.id);
    const directCount = await getDirectReferrals(user.id);
    const totalTeam = await getDownlineCount(user.id);
    res.json({ success: true, data: { ...stats, directReferrals: directCount, totalTeamSize: totalTeam } } as ApiResponse);
  } catch (err) { logError('getStats', err); res.status(500).json({ success: false, message: 'Failed to load stats' } as ApiResponse); }
}

export async function getLineage(req: Request, res: Response): Promise<void> {
  try {
    const { userId } = req.params;
    const lineage: any[] = [];
    let current = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, sponsorId: true, memberId: true, username: true, fullName: true, rank: true, profilePicture: true } });
    while (current && current.sponsorId) {
      const parent = await prisma.user.findUnique({ where: { id: current.sponsorId }, select: { id: true, memberId: true, username: true, fullName: true, rank: true, profilePicture: true, sponsorId: true } });
      if (!parent) break;
      lineage.push(parent);
      current = parent;
    }
    res.json({ success: true, data: { lineage: lineage.reverse() } } as ApiResponse);
  } catch (err) { logError('getLineage', err); res.status(500).json({ success: false, message: 'Failed to load lineage' } as ApiResponse); }
}
