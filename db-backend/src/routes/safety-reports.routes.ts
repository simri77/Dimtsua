import { Router } from "express";
import { z } from "zod";
import { Types } from "mongoose";
import { SafetyReport, Organization, AuditLog } from "../models/index.js";
import { authenticateAdmin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess, sendError } from "../utils/response.js";

const router = Router();

// Validation schemas
const safetyReportsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(["open", "in_review", "resolved", "dismissed"]).optional(),
  type: z.string().optional(),
  targetType: z.string().optional(),
});

const updateSchema = z.object({
  status: z.enum(["open", "in_review", "resolved", "dismissed"]),
  adminNote: z.string().max(1000).optional(),
});

// GET /safety-reports
router.get(
  "/",
  authenticateAdmin,
  validate({ query: safetyReportsQuerySchema }),
  asyncHandler(async (req, res) => {
    const { page, limit, status, type, targetType } = safetyReportsQuerySchema.parse(req.query);

    const filter: Record<string, any> = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (targetType) filter.targetType = targetType;

    const skip = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      SafetyReport.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("resolvedBy", "name email")
        .lean(),
      SafetyReport.countDocuments(filter),
    ]);

    sendSuccess(res, {
      reports: reports.map((report) => ({
        id: report._id.toString(),
        type: report.type,
        targetType: report.targetType,
        targetId: report.targetId,
        description: report.description,
        status: report.status,
        adminNote: report.adminNote,
        resolvedBy: report.resolvedBy,
        resolvedAt: report.resolvedAt,
        createdAt: report.createdAt,
        updatedAt: report.updatedAt,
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

// GET /safety-reports/:id
router.get(
  "/:id",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const report = await SafetyReport.findById(req.params.id)
      .populate("resolvedBy", "name email")
      .lean();
    if (!report) {
      sendError(res, 404, "NOT_FOUND", "Safety report not found");
      return;
    }

    sendSuccess(res, {
      id: report._id.toString(),
      type: report.type,
      targetType: report.targetType,
      targetId: report.targetId,
      description: report.description,
      status: report.status,
      adminNote: report.adminNote,
      resolvedBy: report.resolvedBy,
      resolvedAt: report.resolvedAt,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
    });
  })
);

// PATCH /safety-reports/:id
router.patch(
  "/:id",
  authenticateAdmin,
  validate({ body: updateSchema }),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, adminNote } = req.body;
    const adminId = req.admin!.id;

    const report = await SafetyReport.findById(id);
    if (!report) {
      sendError(res, 404, "NOT_FOUND", "Safety report not found");
      return;
    }

    const previousStatus = report.status;
    report.status = status;
    if (adminNote) report.adminNote = adminNote;

    if (status === "resolved" && previousStatus !== "resolved") {
      report.resolvedBy = new Types.ObjectId(adminId);
      report.resolvedAt = new Date();

      // If this is a wrong_contact_info report on an organization, flag it for re-check
      if (
        report.type === "wrong_contact_info" &&
        report.targetType === "organization" &&
        report.targetId
      ) {
        const org = await Organization.findById(report.targetId);
        if (org && org.status === "verified") {
          // Reset lastCheckedAt to trigger overdue flag
          const oldDate = org.lastCheckedAt || new Date();
          const overdueDate = new Date();
          overdueDate.setDate(overdueDate.getDate() - 91);
          org.lastCheckedAt = overdueDate;
          await org.save();
        }
      }
    }

    await report.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "update_safety_report",
      entity: "SafetyReport",
      entityId: report._id.toString(),
    });

    sendSuccess(res, {
      status: report.status,
      adminNote: report.adminNote,
      resolvedBy: report.resolvedBy,
      resolvedAt: report.resolvedAt,
    });
  })
);

export default router;
