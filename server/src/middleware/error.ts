import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('API Error:', err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.code === 'P2002') {
    statusCode = 409;
    message = 'An item with this name or unique value already exists.';
  } else if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Cannot complete operation due to linked records.';
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'The requested item was not found or was already deleted.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: message,
    code: err.code || undefined,
    errors: err.errors || undefined,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};