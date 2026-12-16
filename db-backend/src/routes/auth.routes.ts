import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import { JsonWebTokenError } from "jsonwebtoken";
import { User, AuditLog } from "../models/index.js";
import { authenticateAdmin } from "../middleware/auth.js";
import { authLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  getAdminAuthCookieOptions,
  signAdminAccessToken,
  signAdminRefreshToken,
  verifyAdminRefreshToken,
  type AdminTokenPayload,
} from "../utils/jwt.js";
import { sendError, sendSuccess } from "../utils/response.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

router.post(
  "/login",
  authLimiter,
  validate({ body: loginSchema }),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || user.role !== "admin" || !user.isActive) {
      sendError(res, 401, "INVALID_CREDENTIALS", "Invalid email or password");
      return;
    }

    if (!(await bcrypt.compare(password, user.passwordHash))) {
      sendError(res, 401, "INVALID_CREDENTIALS", "Invalid email or password");
      return;
    }

    const payload = { sub: user._id.toString(), role: "admin" as const };
    res.cookie(
      "hv_admin_access",
      signAdminAccessToken(payload),
      getAdminAuthCookieOptions(15 * 60 * 1000)
    );
    res.cookie(
      "hv_admin_refresh",
      signAdminRefreshToken(payload),
      getAdminAuthCookieOptions(7 * 24 * 60 * 60 * 1000)
    );

    await AuditLog.create({
      actorId: user._id,
      action: "login",
      entity: "User",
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
  })
);

router.post(
  "/refresh",
  asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.hv_admin_refresh as string | undefined;
    if (!refreshToken) {
      sendError(res, 401, "NO_REFRESH_TOKEN", "Refresh token not found");
      return;
    }

    let decoded: AdminTokenPayload;
    try {
      decoded = verifyAdminRefreshToken(refreshToken);
    } catch (error) {
      if (!(error instanceof JsonWebTokenError)) throw error;
      sendError(res, 401, "INVALID_REFRESH_TOKEN", "Invalid or expired refresh token");
      return;
    }

    if (decoded.role !== "admin") {
      sendError(res, 403, "FORBIDDEN", "Admin access only");
      return;
    }

    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive || user.role !== "admin") {
      sendError(res, 401, "INVALID_USER", "User not found or inactive");
      return;
    }

    res.cookie(
      "hv_admin_access",
      signAdminAccessToken({ sub: user._id.toString(), role: "admin" }),
      getAdminAuthCookieOptions(15 * 60 * 1000)
    );
    sendSuccess(res, {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword ?? false,
      },
    });
  })
);

router.post(
  "/logout",
  asyncHandler(async (_req, res) => {
    const options = getAdminAuthCookieOptions(0);
    res.clearCookie("hv_admin_access", options);
    res.clearCookie("hv_admin_refresh", options);
    sendSuccess(res, null);
  })
);

router.get(
  "/me",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.admin!.id);
    if (!user || !user.isActive) {
      sendError(res, 401, "INVALID_USER", "User not found or inactive");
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
  })
);

router.post(
  "/change-password",
  authenticateAdmin,
  validate({ body: changePasswordSchema }),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.admin!.id).select("+passwordHash");
    if (!user) {
      throw new AppError(401, "INVALID_USER", "User not found");
    }

    if (!(await bcrypt.compare(req.body.currentPassword, user.passwordHash))) {
      sendError(res, 401, "INVALID_PASSWORD", "Current password is incorrect");
      return;
    }

    user.passwordHash = await bcrypt.hash(req.body.newPassword, 12);
    user.mustChangePassword = false;
    await user.save();

    await AuditLog.create({
      actorId: user._id,
      action: "change_password",
      entity: "User",
      entityId: user._id.toString(),
    });
    sendSuccess(res, null);
  })
);

export default router;
