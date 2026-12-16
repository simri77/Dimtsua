import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

const isTestEnv = process.env.NODE_ENV === "test";
const cwdEnvPath = path.resolve(process.cwd(), ".env");
const packageEnvPath = path.resolve(import.meta.dirname, "../../.env");
const envPath = fs.existsSync(cwdEnvPath)
  ? cwdEnvPath
  : fs.existsSync(packageEnvPath)
    ? packageEnvPath
    : null;

if (envPath && !isTestEnv) {
  dotenv.config({ path: envPath });
} else if (!isTestEnv && !process.env.MONGODB_URI) {
  console.error(
    [
      "",
      "[ENV ERROR] Missing db-backend/.env file.",
      "Create it from db-backend/.env.example and set the required variables.",
      "",
    ].join("\n")
  );
  process.exit(1);
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5001),
  MONGODB_URI: isTestEnv
    ? z.string().min(1).default("mongodb://localhost:27017/her_voice_test")
    : z.string().min(1),
  ADMIN_CORS_ORIGINS: z.string().default("http://localhost:5174"),
  ADMIN_JWT_ACCESS_SECRET: isTestEnv
    ? z.string().min(16).default("test-only-admin-access-secret-min-16-chars")
    : z.string().min(16),
  ADMIN_JWT_REFRESH_SECRET: isTestEnv
    ? z.string().min(16).default("test-only-admin-refresh-secret-min-16-chars")
    : z.string().min(16),
  ADMIN_JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  ADMIN_JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  SEED_ADMIN_EMAIL: z.string().trim().email().optional(),
  SEED_ADMIN_PASSWORD: z.string().trim().min(8).optional(),
  ORG_RECHECK_DAYS: z.coerce.number().int().min(1).default(90),
  TOKEN_HASH_PEPPER: isTestEnv ? z.string().min(8).default("test-pepper-min-8") : z.string().min(8),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("\n[ENV ERROR] Invalid environment variable(s) in db-backend/.env:");
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join(".") || "ENV"}: ${issue.message}`);
  }
  console.error("\nCompare db-backend/.env with db-backend/.env.example.\n");
  process.exit(1);
}

export const env = {
  ...parsed.data,
  adminCorsOriginsList: parsed.data.ADMIN_CORS_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};
