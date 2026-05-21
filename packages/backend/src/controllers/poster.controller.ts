import type { Request, Response } from 'express';
import { prisma } from '../config/database';
import { logError } from '../utils/logger';
import type { ApiResponse } from '../types';

export async function getTemplates(_req: Request, res: Response): Promise<void> {
  try {
    const templates = await prisma.posterTemplate.findMany({ where: { isActive: true }, orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data: { templates } } as ApiResponse);
  } catch (err) { logError('getTemplates', err); res.status(500).json({ success: false, message: 'Failed to load templates' } as ApiResponse); }
}

export async function generatePoster(req: Request, res: Response): Promise<void> {
  try {
    const user = (req as any).user;
    const { templateId } = req.body;
    const template = templateId ? await prisma.posterTemplate.findUnique({ where: { id: templateId } }) : null;
    const posterData = {
      userName: user.fullName,
      memberId: user.memberId,
      referralCode: user.referralCode,
      rank: user.rank,
      whatsapp: user.whatsapp || '',
      template: template || { name: 'Default Gold' },
      registrationUrl: `${process.env.FRONTEND_URL}/register?ref=${user.referralCode}`,
    };
    res.json({ success: true, data: { posterData } } as ApiResponse);
  } catch (err) { logError('generatePoster', err); res.status(500).json({ success: false, message: 'Failed to generate poster' } as ApiResponse); }
}

export async function uploadTemplate(req: Request, res: Response): Promise<void> {
  try {
    if (!req.file) { res.status(400).json({ success: false, message: 'Template image required' } as ApiResponse); return; }
    const { name } = req.body;
    const templateUrl = `/uploads/${req.file.filename}`;
    const template = await prisma.posterTemplate.create({ data: { name, templateUrl } });
    res.status(201).json({ success: true, data: { template } } as ApiResponse);
  } catch (err) { logError('uploadTemplate', err); res.status(500).json({ success: false, message: 'Failed to upload template' } as ApiResponse); }
}
