import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

const isTestEnv = process.env.NODE_ENV === 'test';
const cwdEnvPath = path.resolve(process.cwd(), '.env');
const pkgEnvPath = path.resolve(import.meta.dirname, '../../.env');
const resolvedEnvPath = fs.existsSync(cwdEnvPath)
  ? cwdEnvPath
  : fs.existsSync(pkgEnvPath)
    ? pkgEnvPath
    : null;

if (resolvedEnvPath) {
  dotenv.config({ path: resolvedEnvPath });
} else if (!isTestEnv && !process.env.MONGODB_URI) {
  console.error(
    [
      '',
      '[ENV ERROR] Missing backend/.env file.',
      'Please create one before starting the server:',
      '  cd backend',
      '  cp .env.example .env   (Windows CMD: copy .env.example .env)',
      'Then set MONGODB_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, CONTACT_ENCRYPTION_KEY, and TOKEN_HASH_PEPPER.',
      '',
    ].join('\n'),
  );
  process.exit(1);
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce
    .number({ invalid_type_error: 'Must be a valid TCP port number (e.g. 5000)' })
    .int()
    .min(1, 'Must be between 1 and 65535')
    .max(65535, 'Must be between 1 and 65535')
    .default(5000),
  MONGODB_URI: isTestEnv
    ? z.string().min(1).default('mongodb://localhost:27017/her_voice_test')
    : z
        .string({ required_error: 'Required. Provide a MongoDB URI (mongodb://... or mongodb+srv://...)' })
        .min(1, 'Cannot be empty. Provide a MongoDB URI (mongodb://... or mongodb+srv://...)')
        .refine((uri) => uri.startsWith('mongodb+srv://'), {
          message: 'MONGODB_URI must use mongodb+srv:// for MongoDB Atlas',
        }),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173,http://localhost:5174,http://localhost:5175'),
  ORGANIZER_PORTAL_URL: z.string().url().default('http://localhost:5175/login'),
  JWT_ACCESS_SECRET: isTestEnv
    ? z.string().min(16).default('test-only-access-secret-min-16-chars')
    : z
        .string({ required_error: 'Required. Provide a random string with at least 16 characters' })
        .min(16, 'Must be at least 16 characters'),
  JWT_REFRESH_SECRET: isTestEnv
    ? z.string().min(16).default('test-only-refresh-secret-min-16-chars')
    : z
        .string({ required_error: 'Required. Provide a random string with at least 16 characters' })
        .min(16, 'Must be at least 16 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  CONTACT_ENCRYPTION_KEY: isTestEnv
    ? z
        .string()
        .regex(/^[0-9a-fA-F]{64}$/)
        .default('0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef')
    : z
        .string({ required_error: 'Required. Must be 64 hexadecimal characters (32 bytes)' })
        .regex(/^[0-9a-fA-F]{64}$/, 'Must be exactly 64 hexadecimal characters (0-9, a-f)'),
  TOKEN_HASH_PEPPER: isTestEnv
    ? z.string().min(8).default('test-pepper-min-8')
    : z
        .string({ required_error: 'Required. Provide a random string with at least 8 characters' })
        .min(8, 'Must be at least 8 characters'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('\n[ENV ERROR] Invalid environment variable(s) in backend/.env:');
  for (const issue of parsed.error.issues) {
    const key = issue.path.join('.') || 'ENV';
    console.error(`  - ${key}: ${issue.message}`);
  }
  console.error('\nCompare your backend/.env against backend/.env.example and fix the fields above.\n');
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOriginsList: parsed.data.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
