// Keep in sync with backend/src/middleware/privacy.ts
import type { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger.js';

/**
 * Applies strict privacy headers and logs only coarse, non-identifying metadata.
 */
export function privacyMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  const start = Date.now();
  res.on('finish', () => {
    logger.info(
      {
        method: req.method,
        path: req.baseUrl + req.path,
        statusCode: res.statusCode,
        durationMs: Date.now() - start,
      },
      'admin_api_request',
    );
  });

  next();
}
