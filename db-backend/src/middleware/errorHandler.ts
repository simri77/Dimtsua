// Keep in sync with backend/src/middleware/errorHandler.ts
import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { logger } from '../config/logger.js';
import { sendError } from '../utils/response.js';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  sendError(res, 404, 'NOT_FOUND', 'Resource not found');
}

/**
 * Centralized error handler that never leaks stack traces, database internals, or secrets.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    sendError(res, err.statusCode, err.code, err.message);
    return;
  }

  if (err instanceof ZodError) {
    sendError(res, 400, 'VALIDATION_ERROR', 'Invalid request data', err.flatten().fieldErrors);
    return;
  }

  logger.error(
    {
      errName: err instanceof Error ? err.name : 'UnknownError',
      errMessage: err instanceof Error ? err.message : 'Unexpected error',
    },
    'Unhandled server error',
  );

  sendError(res, 500, 'INTERNAL_ERROR', 'An unexpected error occurred. Please try again later.');
}
