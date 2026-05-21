import type { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import type { ApiResponse } from '../types';

export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
      res.status(400).json({ success: false, message: 'Validation failed', errors } as ApiResponse);
      return;
    }
    next();
  };
}
