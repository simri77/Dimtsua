import type { NextFunction, Request, Response } from 'express';
import { verifyAccessToken, type AuthRole } from '../utils/jwt.js';
import { sendError } from '../utils/response.js';

export interface AuthenticatedStaff {
  id: string;
  role: AuthRole;
  organizationId?: string;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthenticatedStaff;
  }
}

/**
 * Verifies the staff JWT access token from httpOnly cookie (or Bearer header fallback).
 * Girls/public users never log in; this middleware protects staff-only routes.
 */
function authenticate(req: Request, res: Response, next: NextFunction): void {
  const cookieToken = req.cookies?.accessToken as string | undefined;
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;

  const token = cookieToken ?? bearerToken;

  if (!token) {
    sendError(res, 401, 'UNAUTHORIZED', 'Authentication required');
    return;
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = {
      id: decoded.sub,
      role: decoded.role,
      organizationId: decoded.organizationId,
    };
    next();
  } catch {
    sendError(res, 401, 'INVALID_TOKEN', 'Session is invalid or expired');
  }
}

export function authenticateStaff(req: Request, res: Response, next: NextFunction): void {
  authenticate(req, res, () => {
    if (!req.user || !['admin', 'org_admin', 'volunteer'].includes(req.user.role)) {
      sendError(res, 403, 'STAFF_ACCESS_REQUIRED', 'Staff account required');
      return;
    }

    next();
  });
}

export function authenticateSession(req: Request, res: Response, next: NextFunction): void {
  authenticate(req, res, next);
}

export function authenticateUser(req: Request, res: Response, next: NextFunction): void {
  authenticate(req, res, () => {
    if (req.user?.role !== 'user') {
      sendError(res, 403, 'USER_ACCESS_REQUIRED', 'User account required');
      return;
    }

    next();
  });
}
