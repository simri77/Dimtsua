import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import { Types } from "mongoose";
import { User, AuditLog } from "../models/index.js";
import { authenticateAdmin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { generateTemporaryPassword } from "../utils/crypto.js";

const router = Router();

// Validation schemas
const usersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  organizationId: z.string().optional(),
  role: z.enum(["org_admin", "volunteer"]).optional(),
  active: z
    .string()
    .transform((val) => val === "true")
    .optional(),
});

// GET /users
router.get(
  "/",
  authenticateAdmin,
  validate({ query: usersQuerySchema }),
  asyncHandler(async (req, res) => {
    const { page, limit, organizationId, role, active } = usersQuerySchema.parse(req.query);

    const filter: Record<string, any> = { role: { $ne: "admin" } }; // Exclude admins from list
    if (organizationId) filter.organizationId = organizationId;
    if (role) filter.role = role;
    if (active !== undefined) filter.isActive = active;

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-passwordHash")
        .populate<{
          organizationId: { _id: Types.ObjectId; name: string } | null;
        }>("organizationId", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    sendSuccess(res, {
      users: users.map((user) => ({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId?._id?.toString(),
        organizationName: user.organizationId?.name,
        isActive: user.isActive,
        mustChangePassword: user.mustChangePassword,
        createdAt: user.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  })
);

// PATCH /users/:id/activate
router.patch(
  "/:id/activate",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const adminId = req.admin!.id;

    if (id === adminId) {
      sendError(res, 400, "CANNOT_MODIFY_SELF", "Cannot modify your own account");
      return;
    }

    const user = await User.findById(id);
    if (!user) {
      sendError(res, 404, "NOT_FOUND", "User not found");
      return;
    }

    if (user.role === "admin") {
      sendError(res, 403, "CANNOT_MODIFY_ADMIN", "Cannot modify admin accounts");
      return;
    }

    user.isActive = true;
    await user.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "activate_user",
      entity: "User",
      entityId: user._id.toString(),
    });

    sendSuccess(res, { isActive: user.isActive });
  })
);

// PATCH /users/:id/deactivate
router.patch(
  "/:id/deactivate",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const adminId = req.admin!.id;

    if (id === adminId) {
      sendError(res, 400, "CANNOT_MODIFY_SELF", "Cannot modify your own account");
      return;
    }

    const user = await User.findById(id);
    if (!user) {
      sendError(res, 404, "NOT_FOUND", "User not found");
      return;
    }

    if (user.role === "admin") {
      sendError(res, 403, "CANNOT_MODIFY_ADMIN", "Cannot modify admin accounts");
      return;
    }

    user.isActive = false;
    await user.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "deactivate_user",
      entity: "User",
      entityId: user._id.toString(),
    });

    sendSuccess(res, { isActive: user.isActive });
  })
);

// POST /users/:id/reset-password
router.post(
  "/:id/reset-password",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const adminId = req.admin!.id;

    if (id === adminId) {
      sendError(res, 400, "CANNOT_MODIFY_SELF", "Cannot modify your own account");
      return;
    }

    const user = await User.findById(id);
    if (!user) {
      sendError(res, 404, "NOT_FOUND", "User not found");
      return;
    }

    if (user.role === "admin") {
      sendError(res, 403, "CANNOT_MODIFY_ADMIN", "Cannot modify admin accounts");
      return;
    }

    const tempPassword = generateTemporaryPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 12);
    user.passwordHash = passwordHash;
    user.mustChangePassword = true;
    await user.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "reset_user_password",
      entity: "User",
      entityId: user._id.toString(),
    });

    // Return temp password only once
    sendSuccess(res, {
      temporaryPassword: tempPassword,
      mustChangePassword: true,
    });
  })
);

export default router;
