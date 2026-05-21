import { NextFunction, Request, Response } from 'express';
import { ApiResponse, AppError } from '../types';

export type Validator = (req: Request) => string[];

export const validate = (validator: Validator) => (req: Request, _res: Response<ApiResponse>, next: NextFunction): void => {
  const errors = validator(req);
  if (errors.length > 0) {
    next(new AppError('Validation failed', 400, errors));
    return;
  }
  next();
};

export const requiredString = (value: unknown, field: string, min = 1): string | null => {
  if (typeof value !== 'string' || value.trim().length < min) {
    return `${field} is required`;
  }
  return null;
};

export const optionalString = (value: unknown, field: string, max = 1000): string | null => {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string' || value.trim().length > max) {
    return `${field} must be a string with at most ${max} characters`;
  }
  return null;
};
