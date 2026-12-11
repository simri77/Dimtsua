// Keep in sync with backend/src/utils/response.ts
import type { Response } from 'express';

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  error: ApiErrorPayload | null;
}

export function sendSuccess<T>(res: Response, data: T, statusCode = 200): Response {
  const body: ApiResponse<T> = {
    success: true,
    data,
    error: null,
  };
  return res.status(statusCode).json(body);
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  details?: unknown,
): Response {
  const body: ApiResponse<null> = {
    success: false,
    data: null,
    error: details !== undefined ? { code, message, details } : { code, message },
  };
  return res.status(statusCode).json(body);
}
