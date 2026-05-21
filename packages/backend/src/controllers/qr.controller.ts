import type { Request, Response } from 'express';
import { prisma } from '../config/database';
import { logError } from '../utils/logger';
import type { ApiResponse } from '../types';

export async function getMyQR(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    let qr = await prisma.qRProfile.findUnique({ where: { userId: user.id } });
    if (!qr) qr = await prisma.qRProfile.create({ data: { userId: user.id } });
    res.json({ success: true, data: { qrProfile: qr } } as ApiResponse);
  } catch (err) { logError('getMyQR', err); res.status(500).json({ success: false, message: 'Failed to load QR profile' } as ApiResponse); }
}

export async function updateQR(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const { qrImageUrl, qrTargetUrl, facebook, instagram, twitter, tiktok, telegram, isPublic } = req.body;
    const qr = await prisma.qRProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, qrImageUrl, qrTargetUrl, facebook, instagram, twitter, tiktok, telegram, isPublic: isPublic !== false },
      update: { qrImageUrl, qrTargetUrl, facebook, instagram, twitter, tiktok, telegram, isPublic: isPublic !== undefined ? isPublic : undefined },
    });
    res.json({ success: true, data: { qrProfile: qr } } as ApiResponse);
  } catch (err) { logError('updateQR', err); res.status(500).json({ success: false, message: 'Failed to update QR profile' } as ApiResponse); }
}

export async function uploadQRImage(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    if (!req.file) { res.status(400).json({ success: false, message: 'Image required' } as ApiResponse); return; }
    const qrImageUrl = `/uploads/${req.file.filename}`;
    const qr = await prisma.qRProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, qrImageUrl },
      update: { qrImageUrl },
    });
    res.json({ success: true, data: { qrProfile: qr, qrImageUrl } } as ApiResponse);
  } catch (err) { logError('uploadQRImage', err); res.status(500).json({ success: false, message: 'Failed to upload QR image' } as ApiResponse); }
}

export async function getPublicProfile(req: Request, res: Response): Promise<void> {
  try {
    const { username } = req.params;
    const user = await prisma.user.findUnique({
      where: { username },
      select: { id: true, memberId: true, username: true, fullName: true, profilePicture: true, rank: true, whatsapp: true, bio: true, referralCode: true, qrProfile: true, createdAt: true },
    });
    if (!user || !user.qrProfile || !user.qrProfile.isPublic) {
      res.status(404).json({ success: false, message: 'Profile not found or private' } as ApiResponse); return;
    }
    res.json({ success: true, data: { profile: user } } as ApiResponse);
  } catch (err) { logError('getPublicProfile', err); res.status(500).json({ success: false, message: 'Failed to load profile' } as ApiResponse); }
}
