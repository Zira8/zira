import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

const tokens = new Map<string, string>();

export function generateCsrfToken(sessionId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  tokens.set(sessionId, token);
  setTimeout(() => tokens.delete(sessionId), 60 * 60 * 1000);
  return token;
}

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const token = req.headers['x-csrf-token'] as string;
  const sessionId = req.headers['x-session-id'] as string;
  if (!token || !sessionId || tokens.get(sessionId) !== token) {
    res.status(403).json({ success: false, message: 'Invalid CSRF token' });
    return;
  }
  next();
}
