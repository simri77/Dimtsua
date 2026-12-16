import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { User } from "../models/index.js";

async function seedAdmin() {
  if (!env.SEED_ADMIN_EMAIL || !env.SEED_ADMIN_PASSWORD) {
    throw new Error("SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be configured.");
  }

  if (!(await connectDatabase())) {
    throw new Error("Cannot create an admin account without a database connection.");
  }

  try {
    const existing = await User.findOne({ email: env.SEED_ADMIN_EMAIL });
    if (existing) {
      if (existing.role !== "admin") {
        throw new Error("The configured admin email is already used by a non-admin account.");
      }
      logger.info("An admin account already exists; no credentials were changed.");
      return;
    }

    await User.create({
      name: "Platform Admin",
      email: env.SEED_ADMIN_EMAIL,
      passwordHash: await bcrypt.hash(env.SEED_ADMIN_PASSWORD, 12),
      role: "admin",
      isActive: true,
      mustChangePassword: true,
    });
    logger.info("Initial admin account created. Change its password after first sign-in.");
  } finally {
    await mongoose.disconnect();
  }
}

void seedAdmin().catch((error: unknown) => {
  logger.error({ err: error }, "Admin account seed failed.");
  process.exitCode = 1;
});
