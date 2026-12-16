import { Router } from "express";
import { z } from "zod";
import { AuditLog } from "../models/index.js";
import { authenticateAdmin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";

const router = Router();

// Validation schemas
const auditLogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  actor: z.string().optional(),
  action: z.string().optional(),
  entity: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

// GET /audit-logs
router.get(
  "/",
  authenticateAdmin,
  validate({ query: auditLogsQuerySchema }),
  asyncHandler(async (req, res) => {
    const { page, limit, actor, action, entity, startDate, endDate } = auditLogsQuerySchema.parse(
      req.query
    );

    const filter: Record<string, any> = {};
    if (actor) filter.actorId = actor;
    if (action) filter.action = { $regex: action, $options: "i" };
    if (entity) filter.entity = { $regex: entity, $options: "i" };
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .populate("actorId", "name email role")
        .lean(),
      AuditLog.countDocuments(filter),
    ]);

    sendSuccess(res, {
      logs: logs.map((log) => ({
        id: log._id.toString(),
        actor: log.actorId,
        action: log.action,
        entity: log.entity,
        entityId: log.entityId,
        timestamp: log.timestamp,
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

export default router;
