import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/responseHandler';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('❌ Error caught by global handler:', err.stack || err.message || err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const errors = err.errors || null;

  return sendError(res, message, statusCode, errors);
};
