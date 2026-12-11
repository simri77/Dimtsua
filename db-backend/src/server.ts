import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

async function bootstrap() {
  const connected = await connectDatabase();
  if (!connected) {
    logger.error('Cannot start server without database connection');
    process.exit(1);
  }

  const app = createApp();
  app.listen(env.PORT, () => {
    logger.info({ port: env.PORT, env: env.NODE_ENV }, 'Her Voice Admin API server listening');
  });
}

void bootstrap();
