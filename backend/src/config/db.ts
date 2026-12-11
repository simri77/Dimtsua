import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

export async function connectDatabase(): Promise<boolean> {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    logger.info('MongoDB connected');
    return true;
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown database connection error';
    logger.warn(
      { reason },
      `MongoDB connection failed (${reason}). Check that MongoDB is running (docker compose up -d) or verify MONGODB_URI in backend/.env.`,
    );
    return false;
  }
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
