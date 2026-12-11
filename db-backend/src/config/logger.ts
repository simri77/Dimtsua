import pino from 'pino';
import { env } from './env.js';

/**
 * Privacy-first structured logger for admin API.
 * Redacts credentials, tokens, contact details, and IP/client-identifying headers.
 */
export const logger = pino({
  level: env.NODE_ENV === 'test' ? 'silent' : env.LOG_LEVEL,
  redact: {
    paths: [
      'password',
      'passwordHash',
      'token',
      'accessToken',
      'refreshToken',
      'referenceCode',
      'removalToken',
      'contactDetails',
      'req.headers.authorization',
      'req.headers.cookie',
      'req.headers["x-forwarded-for"]',
      'req.headers["x-real-ip"]',
      'req.remoteAddress',
      'ip',
      '*.password',
      '*.passwordHash',
      '*.contactDetails',
      '*.token',
      '*.ip',
    ],
    censor: '[REDACTED]',
  },
});
