import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import { User } from '../models/index.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  signAdminAccessToken,
  signAdminRefreshToken,
  verifyAdminRefreshToken,
  getAdminAuthCookieOptions,
} from '../utils/jwt.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { AppError } from '../middleware/errorHandler.js';
import { AuditLog } from '../models/index.js';

const router = Router();

// Validation schemas
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

// POST /auth/login
router.post(
  '/login',
  authLimiter,
  validate({ body: loginSchema }),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Only the hidden password field may be added here. Naming any other field
    // turns this into an inclusion projection and drops role, isActive, and email.
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password');
      return;
    }

    if (user.role !== 'admin') {
      sendError(res, 403, 'FORBIDDEN', 'Admin access only');
      return;
    }

    if (!user.isActive) {
      sendError(res, 403, 'ACCOUNT_DISABLED', 'Account is disabled');
      return;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password');
      return;
    }

    const payload = { sub: user._id.toString(), role: 'admin' as const };
    const accessToken = signAdminAccessToken(payload);
    const refreshToken = signAdminRefreshToken(payload);

    const accessMaxAge = 15 * 60 * 1000; // 15 minutes
    const refreshMaxAge = 7 * 24 * 60 * 60 * 1000; // 7 days

    res.cookie('hv_admin_access', accessToken, getAdminAuthCookieOptions(accessMaxAge));
    res.cookie('hv_admin_refresh', refreshToken, getAdminAuthCookieOptions(refreshMaxAge));

    // Audit log
    await AuditLog.create({
      actorId: user._id,
      action: 'login',
      entity: 'User',
      entityId: user._id.toString(),
    });

    sendSuccess(res, {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword ?? false,
      },
    });
  }),
);

// POST /auth/refresh
router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.hv_admin_refresh as string | undefined;
    if (!refreshToken) {
      sendError(res, 401, 'NO_REFRESH_TOKEN', 'Refresh token not found');
      return;
    }

    try {
      const decoded = verifyAdminRefreshToken(refreshToken);
      if (decoded.role !== 'admin') {
        sendError(res, 403, 'FORBIDDEN', 'Admin access only');
        return;
      }

      const user = await User.findById(decoded.sub);
      if (!user || !user.isActive || user.role !== 'admin') {
        sendError(res, 401, 'INVALID_USER', 'User not found or inactive');
        return;
      }

      const payload = { sub: user._id.toString(), role: 'admin' as const };
      const newAccessToken = signAdminAccessToken(payload);

      const accessMaxAge = 15 * 60 * 1000;
      res.cookie('hv_admin_access', newAccessToken, getAdminAuthCookieOptions(accessMaxAge));

      sendSuccess(res, {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          mustChangePassword: user.mustChangePassword ?? false,
        },
      });
    } catch {
      sendError(res, 401, 'INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token');
    }
  }),
);

// POST /auth/logout
router.post(
  '/logout',
  asyncHandler(async (_req, res) => {
    res.clearCookie('hv_admin_access');
    res.clearCookie('hv_admin_refresh');
    sendSuccess(res, null);
  }),
);

// GET /auth/me
router.get(
  '/me',
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.admin!.id);
    if (!user || !user.isActive) {
      sendError(res, 401, 'INVALID_USER', 'User not found or inactive');
      return;
    }

    sendSuccess(res, {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword ?? false,
      },
    });
  }),
);

// POST /auth/change-password
router.post(
  '/change-password',
  authenticateAdmin,
  validate({ body: changePasswordSchema }),
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const adminId = req.admin!.id;

    const user = await User.findById(adminId).select('+passwordHash');
    if (!user) {
      throw new AppError(401, 'INVALID_USER', 'User not found');
    }

    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      sendError(res, 401, 'INVALID_PASSWORD', 'Current password is incorrect');
      return;
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    user.passwordHash = passwordHash;
    user.mustChangePassword = false;
    await user.save();

    // Audit log
    await AuditLog.create({
      actorId: user._id,
      action: 'change_password',
      entity: 'User',
      entityId: user._id.toString(),
    });

    sendSuccess(res, null);
  }),
);

export default router;
