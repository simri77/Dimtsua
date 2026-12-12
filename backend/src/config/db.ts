import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

export async function connectDatabase(): Promise<boolean> {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown Atlas connection error';
    logger.error(
      { reason },
      'MongoDB Atlas connection failed. Verify MONGODB_URI in backend/.env, Atlas DNS/network access, IP allowlist, and database credentials.',
    );
    return false;
  }

  try {
    const collection = mongoose.connection.collection('organizationapplications');
    const indexes = await collection.indexes();
    if (indexes.some((index) => index.name === 'email_1' && index.unique)) {
      await collection.dropIndex('email_1');
    }
    await collection.createIndex(
      { email: 1 },
      {
        name: 'email_1',
        unique: true,
        partialFilterExpression: { status: { $in: ['pending', 'approved'] } },
      },
    );
  } catch (error) {
    logger.warn(
      { reason: error instanceof Error ? error.message : 'Unknown index migration error' },
      'Organization application email index migration skipped',
    );
  }

  logger.info('MongoDB Atlas connected');
  return true;
}

export function getDatabaseStatus(): 'connected' | 'connecting' | 'disconnected' | 'disconnecting' {
  const states: Record<number, 'disconnected' | 'connected' | 'connecting' | 'disconnecting'> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] ?? 'disconnected';
}
