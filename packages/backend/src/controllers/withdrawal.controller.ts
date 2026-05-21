import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

export const list = async (_req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    // TODO: implemented by next task
    res.status(501).json({ success: false, message: 'Withdrawal list endpoint not implemented yet' });
  } catch (error) {
    next(error);
  }
};

export const get = async (_req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    // TODO: implemented by next task
    res.status(501).json({ success: false, message: 'Withdrawal detail endpoint not implemented yet' });
  } catch (error) {
    next(error);
  }
};

export const create = async (_req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    // TODO: implemented by next task
    res.status(501).json({ success: false, message: 'Withdrawal create endpoint not implemented yet' });
  } catch (error) {
    next(error);
  }
};

export const update = async (_req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    // TODO: implemented by next task
    res.status(501).json({ success: false, message: 'Withdrawal update endpoint not implemented yet' });
  } catch (error) {
    next(error);
  }
};

export const remove = async (_req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    // TODO: implemented by next task
    res.status(501).json({ success: false, message: 'Withdrawal delete endpoint not implemented yet' });
  } catch (error) {
    next(error);
  }
};
