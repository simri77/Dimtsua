import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { privacyMiddleware } from './middleware/privacy.js';
import { generalLimiter } from './middleware/rateLimit.js';
import { sanitizeInputs } from './middleware/validate.js';
import apiRoutes from './routes/index.js';

export function createApp() {
  const app = express();

  // Security headers
  app.use(helmet());

  // Strict CORS allowlist - only admin frontend
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.adminCorsOriginsList.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    }),
  );

  // Body size limits & cookies
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(cookieParser());

  // Privacy headers & request logging
  app.use(privacyMiddleware);

  // Rate limiting & NoSQL operator sanitization
  app.use('/api', generalLimiter);
  app.use(sanitizeInputs);

  // API routes
  app.use('/api', apiRoutes);

  // 404 & centralized error handler
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
