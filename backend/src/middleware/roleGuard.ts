import type { NextFunction, Request, Response } from 'express';
import type { StaffRole } from '../utils/jwt.js';
import { sendError } from '../utils/response.js';

/**
 * Enforces that the authenticated staff member holds one of the allowed roles.
 */
export function requireRoles(...allowedRoles: StaffRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 401, 'UNAUTHORIZED', 'Authentication required');
      return;
    }

    if (req.user.role === 'user' || !allowedRoles.includes(req.user.role)) {
      sendError(res, 403, 'FORBIDDEN', 'You do not have permission to perform this action');
      return;
    }

    next();
  };
}

/**
 * Enforces organization-scoped access for org_admin and volunteer roles.
 * Platform admins retain cross-organization access.
 */
export function requireOrgScope(paramKey = 'organizationId') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 401, 'UNAUTHORIZED', 'Authentication required');
      return;
    }

    if (req.user.role === 'admin') {
      next();
      return;
    }

    const targetOrgId = req.params[paramKey] ?? req.body?.[paramKey] ?? req.query?.[paramKey];
    if (!req.user.organizationId || (targetOrgId && targetOrgId !== req.user.organizationId)) {
      sendError(res, 403, 'ORG_SCOPE_FORBIDDEN', 'Access restricted to your organization');
      return;
    }

    next();
  };
}
