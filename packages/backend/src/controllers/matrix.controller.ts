import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

export const list = async (_req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    // TODO: implemented by next task
    res.status(501).json({ success: false, message: 'Matrix list endpoint not implemented yet' });
  } catch (error) {
    next(error);
  }
};

export const get = async (_req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    // TODO: implemented by next task
    res.status(501).json({ success: false, message: 'Matrix detail endpoint not implemented yet' });
  } catch (error) {
    next(error);
  }
};

export const create = async (_req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    // TODO: implemented by next task
    res.status(501).json({ success: false, message: 'Matrix create endpoint not implemented yet' });
  } catch (error) {
    next(error);
  }
};

export const update = async (_req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    // TODO: implemented by next task
    res.status(501).json({ success: false, message: 'Matrix update endpoint not implemented yet' });
  } catch (error) {
    next(error);
  }
};

export const remove = async (_req: Request, res: Response<ApiResponse>, next: NextFunction): Promise<void> => {
  try {
    // TODO: implemented by next task
    res.status(501).json({ success: false, message: 'Matrix delete endpoint not implemented yet' });
  } catch (error) {
    next(error);
  }
};
