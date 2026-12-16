// Keep in sync with backend/src/utils/crypto.ts
import crypto from "node:crypto";
import { env } from "../config/env.js";

// Crockford-like readable alphabet without ambiguous characters (0/O, 1/I/L)
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/**
 * Generates a human-friendly support reference code such as "HV-4K9M-7P2X".
 * Plaintext code is returned once to the user and never stored.
 */
export function generateReferenceCode(): string {
  const bytes = crypto.randomBytes(8);
  let chars = "";
  for (let i = 0; i < 8; i++) {
    const byte = bytes[i] ?? 0;
    chars += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  }
  return `HV-${chars.slice(0, 4)}-${chars.slice(4, 8)}`;
}

/**
 * Generates an opaque high-entropy removal token for anonymous story authors.
 */
export function generateRemovalToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

/**
 * Normalizes and HMAC-SHA256 hashes a reference code or removal token.
 */
export function hashSensitiveToken(rawValue: string, normalize = false): string {
  const value = normalize ? rawValue.trim().toUpperCase() : rawValue.trim();
  return crypto.createHmac("sha256", env.TOKEN_HASH_PEPPER).update(value).digest("hex");
}

/**
 * Generates a temporary password for password resets.
 */
export function generateTemporaryPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.randomBytes(12);
  let password = "";
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(bytes.readUInt8(i) % chars.length);
  }
  return password;
}
