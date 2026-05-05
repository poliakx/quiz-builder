import { Request, Response, NextFunction } from 'express';
import { PrismaClientKnownRequestError, PrismaClientValidationError } from '@prisma/client/runtime/library';

export interface AppError extends Error {
  statusCode?: number;
}

export const errorMiddleware = (
  err: AppError,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void => {
  // Handle known Prisma errors before falling through to the generic handler
  if (err instanceof PrismaClientKnownRequestError) {
    if (err.code === 'P2025') {
      res.status(404).json({ success: false, message: 'Resource not found' });
      return;
    }
    if (err.code === 'P2002') {
      res.status(409).json({ success: false, message: 'A resource with those values already exists' });
      return;
    }
    res.status(400).json({ success: false, message: 'Database request error' });
    return;
  }

  if (err instanceof PrismaClientValidationError) {
    res.status(400).json({ success: false, message: 'Invalid data sent to the database' });
    return;
  }

  const statusCode = err.statusCode ?? 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
