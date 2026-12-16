import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import { Organization, User, AuditLog } from "../models/index.js";
import { authenticateAdmin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess, sendError } from "../utils/response.js";
import { AppError } from "../middleware/errorHandler.js";
import { env } from "../config/env.js";

const router = Router();

// Validation schemas
const organizationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(["pending", "verified", "rejected", "suspended"]).optional(),
  search: z.string().optional(),
  overdue: z
    .string()
    .transform((val) => val === "true")
    .optional(),
});

const verifySchema = z.object({
  orgAdminEmail: z.string().email("Invalid email"),
  orgAdminName: z.string().min(1, "Name is required"),
});

const rejectSchema = z.object({
  reason: z.string().min(1, "Reason is required").max(500),
});

const recheckSchema = z.object({
  note: z.string().max(500).optional(),
});

// GET /organizations
router.get(
  "/",
  authenticateAdmin,
  validate({ query: organizationsQuerySchema }),
  asyncHandler(async (req, res) => {
    const { page, limit, status, search, overdue } = organizationsQuerySchema.parse(req.query);

    const filter: Record<string, any> = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { "location.city": { $regex: search, $options: "i" } },
      ];
    }
    if (overdue) {
      const overdueDate = new Date();
      overdueDate.setDate(overdueDate.getDate() - env.ORG_RECHECK_DAYS);
      filter.status = "verified";
      filter.lastCheckedAt = { $lt: overdueDate };
    }

    const skip = (page - 1) * limit;

    const [orgs, total] = await Promise.all([
      Organization.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Organization.countDocuments(filter),
    ]);

    sendSuccess(res, {
      organizations: orgs.map((org) => ({
        id: org._id.toString(),
        name: org.name,
        description: org.description,
        services: org.services,
        location: org.location,
        operatingHours: org.operatingHours,
        contacts: org.contacts,
        status: org.status,
        lastCheckedAt: org.lastCheckedAt,
        createdAt: org.createdAt,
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

// GET /organizations/:id
router.get(
  "/:id",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const org = await Organization.findById(req.params.id).lean();
    if (!org) {
      sendError(res, 404, "NOT_FOUND", "Organization not found");
      return;
    }

    sendSuccess(res, {
      id: org._id.toString(),
      name: org.name,
      description: org.description,
      services: org.services,
      location: org.location,
      operatingHours: org.operatingHours,
      contacts: org.contacts,
      verificationDocs: org.verificationDocs,
      status: org.status,
      lastCheckedAt: org.lastCheckedAt,
      createdAt: org.createdAt,
      updatedAt: org.updatedAt,
    });
  })
);

// PATCH /organizations/:id/verify
router.patch(
  "/:id/verify",
  authenticateAdmin,
  validate({ body: verifySchema }),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { orgAdminEmail, orgAdminName } = req.body;
    const adminId = req.admin!.id;

    const org = await Organization.findById(id);
    if (!org) {
      sendError(res, 404, "NOT_FOUND", "Organization not found");
      return;
    }

    if (org.status !== "pending") {
      sendError(res, 400, "INVALID_STATUS", "Can only verify pending organizations");
      return;
    }

    // Check if org_admin already exists
    let orgAdmin = await User.findOne({ email: orgAdminEmail });
    if (!orgAdmin) {
      const passwordHash = await bcrypt.hash("TempPass123!", 12);
      orgAdmin = await User.create({
        name: orgAdminName,
        email: orgAdminEmail,
        passwordHash,
        role: "org_admin",
        organizationId: org._id,
        isActive: true,
        mustChangePassword: true,
      });
    } else {
      // Update existing user to be org_admin for this org
      orgAdmin.role = "org_admin";
      orgAdmin.organizationId = org._id;
      orgAdmin.isActive = true;
      await orgAdmin.save();
    }

    org.status = "verified";
    org.lastCheckedAt = new Date();
    await org.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "verify_organization",
      entity: "Organization",
      entityId: org._id.toString(),
    });

    sendSuccess(res, {
      organizationId: org._id.toString(),
      orgAdminId: orgAdmin._id.toString(),
      orgAdminEmail: orgAdmin.email,
      status: org.status,
    });
  })
);

// PATCH /organizations/:id/reject
router.patch(
  "/:id/reject",
  authenticateAdmin,
  validate({ body: rejectSchema }),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { reason } = req.body;
    const adminId = req.admin!.id;

    const org = await Organization.findById(id);
    if (!org) {
      sendError(res, 404, "NOT_FOUND", "Organization not found");
      return;
    }

    if (org.status !== "pending") {
      sendError(res, 400, "INVALID_STATUS", "Can only reject pending organizations");
      return;
    }

    org.status = "rejected";
    await org.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "reject_organization",
      entity: "Organization",
      entityId: org._id.toString(),
    });

    sendSuccess(res, { status: org.status });
  })
);

// PATCH /organizations/:id/suspend
router.patch(
  "/:id/suspend",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const adminId = req.admin!.id;

    const org = await Organization.findById(id);
    if (!org) {
      sendError(res, 404, "NOT_FOUND", "Organization not found");
      return;
    }

    if (org.status === "suspended") {
      sendError(res, 400, "ALREADY_SUSPENDED", "Organization is already suspended");
      return;
    }

    org.status = "suspended";
    await org.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "suspend_organization",
      entity: "Organization",
      entityId: org._id.toString(),
    });

    sendSuccess(res, { status: org.status });
  })
);

// PATCH /organizations/:id/unsuspend
router.patch(
  "/:id/unsuspend",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const adminId = req.admin!.id;

    const org = await Organization.findById(id);
    if (!org) {
      sendError(res, 404, "NOT_FOUND", "Organization not found");
      return;
    }

    if (org.status !== "suspended") {
      sendError(res, 400, "NOT_SUSPENDED", "Organization is not suspended");
      return;
    }

    org.status = "verified";
    org.lastCheckedAt = new Date();
    await org.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "unsuspend_organization",
      entity: "Organization",
      entityId: org._id.toString(),
    });

    sendSuccess(res, { status: org.status });
  })
);

// PATCH /organizations/:id/recheck
router.patch(
  "/:id/recheck",
  authenticateAdmin,
  validate({ body: recheckSchema }),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { note } = req.body;
    const adminId = req.admin!.id;

    const org = await Organization.findById(id);
    if (!org) {
      sendError(res, 404, "NOT_FOUND", "Organization not found");
      return;
    }

    org.lastCheckedAt = new Date();
    await org.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "recheck_organization",
      entity: "Organization",
      entityId: org._id.toString(),
    });

    sendSuccess(res, { lastCheckedAt: org.lastCheckedAt });
  })
);

export default router;
