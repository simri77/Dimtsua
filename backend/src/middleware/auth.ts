import type { NextFunction, Request, Response } from 'express';
import { verifyAccessToken, type StaffRole } from '../utils/jwt.js';
import { sendError } from '../utils/response.js';
import { User } from '../models/User.js';
import { Organization } from '../models/Organization.js';

export interface AuthenticatedStaff {
  id: string;
  role: StaffRole;
  organizationId?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedStaff;
    }
  }
}

/**
 * Verifies the staff JWT access token from httpOnly cookie (or Bearer header fallback).
 * Girls/public users never log in; this middleware protects staff-only routes.
 */
export function authenticateStaff(req: Request, res: Response, next: NextFunction): void {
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

export function requirePasswordChanged(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.user || req.user.role === 'admin') {
    next();
    return;
  }

  void (async () => {
    const user = await User.findById(req.user?.id).select('mustChangePassword organizationId isActive').lean();
    if (!user || !user.isActive) {
      sendError(res, 401, 'ACCOUNT_INACTIVE', 'Account is inactive or unavailable');
      return;
    }
    if (user.organizationId) {
      const organization = await Organization.findById(user.organizationId).select('status').lean();
      if (!organization || organization.status === 'suspended' || organization.status === 'rejected') {
        sendError(res, 403, 'ORGANIZATION_UNAVAILABLE', 'Organization is unavailable');
        return;
      }
    }
    if (user.mustChangePassword) {
      sendError(
        res,
        403,
        'PASSWORD_CHANGE_REQUIRED',
        'You must change your temporary password',
      );
      return;
    }
    next();
  })().catch(next);
}
