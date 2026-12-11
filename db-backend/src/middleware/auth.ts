// Admin-specific authentication middleware
import type { NextFunction, Request, Response } from 'express';
import { verifyAdminAccessToken, type AdminRole } from '../utils/jwt.js';
import { sendError } from '../utils/response.js';

export interface AuthenticatedAdmin {
  id: string;
  role: AdminRole;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AuthenticatedAdmin;
    }
  }
}

/**
 * Verifies the admin JWT access token from httpOnly cookie (or Bearer header fallback).
 * Only users with role "admin" can access the admin API.
 */
export function authenticateAdmin(req: Request, res: Response, next: NextFunction): void {
  const cookieToken = req.cookies?.hv_admin_access as string | undefined;
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;

  const token = cookieToken ?? bearerToken;

  if (!token) {
    sendError(res, 401, 'UNAUTHORIZED', 'Authentication required');
    return;
  }

  try {
    const decoded = verifyAdminAccessToken(token);
    if (decoded.role !== 'admin') {
      sendError(res, 403, 'FORBIDDEN', 'Admin access only');
      return;
    }
    req.admin = {
      id: decoded.sub,
      role: decoded.role,
    };
    next();
  } catch {
    sendError(res, 401, 'INVALID_TOKEN', 'Session is invalid or expired');
  }
}
