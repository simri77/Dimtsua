// Admin-specific JWT utilities (separate from public platform)
import jwt from 'jsonwebtoken';
import type { CookieOptions } from 'express';
import { env } from '../config/env.js';

export type AdminRole = 'admin';

export interface AdminTokenPayload {
  sub: string;
  role: AdminRole;
}

export function signAdminAccessToken(payload: AdminTokenPayload): string {
  return jwt.sign(payload, env.ADMIN_JWT_ACCESS_SECRET, {
    expiresIn: env.ADMIN_JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function signAdminRefreshToken(payload: AdminTokenPayload): string {
  return jwt.sign(payload, env.ADMIN_JWT_REFRESH_SECRET, {
    expiresIn: env.ADMIN_JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAdminAccessToken(token: string): AdminTokenPayload {
  return jwt.verify(token, env.ADMIN_JWT_ACCESS_SECRET) as AdminTokenPayload;
}

export function verifyAdminRefreshToken(token: string): AdminTokenPayload {
  return jwt.verify(token, env.ADMIN_JWT_REFRESH_SECRET) as AdminTokenPayload;
}

export function getAdminAuthCookieOptions(maxAgeMs: number): CookieOptions {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/',
    maxAge: maxAgeMs,
  };
}
