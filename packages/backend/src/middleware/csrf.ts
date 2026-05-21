import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { ApiResponse, AppError } from '../types';

const csrfTokens = new Map<string, number>();
const ttlMs = 60 * 60 * 1000;

const pruneTokens = (): void => {
  const now = Date.now();
  for (const [token, expiresAt] of csrfTokens.entries()) {
    if (expiresAt <= now) csrfTokens.delete(token);
  }
};

export const generateCsrfToken = (_req: Request, res: Response<ApiResponse>): void => {
  pruneTokens();
  const token = crypto.createHmac('sha256', env.CSRF_SECRET).update(crypto.randomBytes(32)).digest('hex');
  csrfTokens.set(token, Date.now() + ttlMs);
  res.json({ success: true, data: { csrfToken: token } });
};

export const verifyCsrfToken = (req: Request, _res: Response<ApiResponse>, next: NextFunction): void => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    next();
    return;
  }
  const token = req.header('x-csrf-token');
  if (!token || !csrfTokens.has(token)) {
    next(new AppError('Invalid CSRF token', 403));
    return;
  }
  csrfTokens.delete(token);
  req.csrfToken = token;
  next();
};
