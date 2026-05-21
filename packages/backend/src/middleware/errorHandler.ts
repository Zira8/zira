import type { Request, Response, NextFunction } from 'express';
import type { ApiResponse } from '../types';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  console.error(`[ERROR] ${err.message}`, err.stack);
  const statusCode = (err as any).statusCode || 500;
  const message = statusCode === 500 ? 'Internal server error' : err.message;
  res.status(statusCode).json({
    success: false,
    message,
    errors: [(err as any).errors || []].flat(),
  } as ApiResponse);
}
