import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../errors/HttpError';

export const notFoundHandler = (_req: Request, res: Response): void => {
  res.status(404).json({
    message: 'Route not found',
  });
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      message: err.message,
      details: err.details,
    });
    return;
  }

  console.error(err);
  res.status(500).json({
    message: 'An unexpected server error occurred. Please try again.',
  });
};
