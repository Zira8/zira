import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { Prisma } from '@prisma/client';
import { ApiResponse, AppError } from '../types';
import { logger } from '../utils/logger';

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction): void => {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
};

export const errorHandler = (error: Error, _req: Request, res: Response<ApiResponse>, _next: NextFunction): void => {
  let statusCode = 500;
  let message = 'Internal server error';
  let errors: string[] = [];

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.errors;
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    statusCode = 400;
    message = 'Database operation failed';
    errors = [error.code];
    if (error.code === 'P2002') {
      statusCode = 409;
      message = 'Duplicate record found';
    }
  } else if (error instanceof multer.MulterError) {
    statusCode = 400;
    message = error.message;
  } else if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired token';
  } else if (process.env.NODE_ENV !== 'production') {
    message = error.message;
  }

  if (statusCode >= 500) {
    logger.error(message, { error: error.message, stack: error.stack });
  }

  res.status(statusCode).json({ success: false, message, errors: errors.length > 0 ? errors : undefined });
};
