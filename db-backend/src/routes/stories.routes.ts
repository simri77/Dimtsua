import { Router } from "express";
import { z } from "zod";
import { Story, AuditLog } from "../models/index.js";
import { authenticateAdmin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess, sendError } from "../utils/response.js";

const router = Router();

// Validation schemas
const storiesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(["pending", "approved", "rejected", "removed"]).optional(),
  purpose: z.string().optional(),
  language: z.enum(["am", "om", "en"]).optional(),
});

const approveRejectSchema = z.object({
  moderationNote: z.string().max(500).optional(),
});

const redactSchema = z.object({
  content: z.string().min(1).max(5000),
});

// GET /stories
router.get(
  "/",
  authenticateAdmin,
  validate({ query: storiesQuerySchema }),
  asyncHandler(async (req, res) => {
    const { page, limit, status, purpose, language } = storiesQuerySchema.parse(req.query);

    const filter: Record<string, any> = {};
    if (status) filter.status = status;
    if (purpose) filter.purpose = purpose;
    if (language) filter.language = language;

    const skip = (page - 1) * limit;

    const [stories, total] = await Promise.all([
      Story.find(filter)
        .select("-removalTokenHash")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Story.countDocuments(filter),
    ]);

    sendSuccess(res, {
      stories: stories.map((story) => ({
        id: story._id.toString(),
        content: story.content,
        purpose: story.purpose,
        language: story.language,
        status: story.status,
        moderationNote: story.moderationNote,
        redactedBy: story.redactedBy,
        redactedAt: story.redactedAt,
        removalRequestedAt: story.removalRequestedAt,
        createdAt: story.createdAt,
        updatedAt: story.updatedAt,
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

// GET /stories/:id
router.get(
  "/:id",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const story = await Story.findById(req.params.id).select("-removalTokenHash").lean();
    if (!story) {
      sendError(res, 404, "NOT_FOUND", "Story not found");
      return;
    }

    sendSuccess(res, {
      id: story._id.toString(),
      content: story.content,
      purpose: story.purpose,
      language: story.language,
      status: story.status,
      moderationNote: story.moderationNote,
      redactedBy: story.redactedBy,
      redactedAt: story.redactedAt,
      removalRequestedAt: story.removalRequestedAt,
      createdAt: story.createdAt,
      updatedAt: story.updatedAt,
    });
  })
);

// PATCH /stories/:id/approve
router.patch(
  "/:id/approve",
  authenticateAdmin,
  validate({ body: approveRejectSchema }),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { moderationNote } = req.body;
    const adminId = req.admin!.id;

    const story = await Story.findById(id);
    if (!story) {
      sendError(res, 404, "NOT_FOUND", "Story not found");
      return;
    }

    if (story.status !== "pending") {
      sendError(res, 400, "INVALID_STATUS", "Can only approve pending stories");
      return;
    }

    story.status = "approved";
    if (moderationNote) story.moderationNote = moderationNote;
    await story.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "approve_story",
      entity: "Story",
      entityId: story._id.toString(),
    });

    sendSuccess(res, { status: story.status });
  })
);

// PATCH /stories/:id/reject
router.patch(
  "/:id/reject",
  authenticateAdmin,
  validate({ body: approveRejectSchema }),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { moderationNote } = req.body;
    const adminId = req.admin!.id;

    const story = await Story.findById(id);
    if (!story) {
      sendError(res, 404, "NOT_FOUND", "Story not found");
      return;
    }

    if (story.status !== "pending") {
      sendError(res, 400, "INVALID_STATUS", "Can only reject pending stories");
      return;
    }

    story.status = "rejected";
    story.moderationNote = moderationNote || "";
    await story.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "reject_story",
      entity: "Story",
      entityId: story._id.toString(),
    });

    sendSuccess(res, { status: story.status });
  })
);

// PATCH /stories/:id/remove
router.patch(
  "/:id/remove",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const adminId = req.admin!.id;

    const story = await Story.findById(id);
    if (!story) {
      sendError(res, 404, "NOT_FOUND", "Story not found");
      return;
    }

    if (story.status === "removed") {
      sendError(res, 400, "ALREADY_REMOVED", "Story is already removed");
      return;
    }

    story.status = "removed";
    await story.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "remove_story",
      entity: "Story",
      entityId: story._id.toString(),
    });

    sendSuccess(res, { status: story.status });
  })
);

// PATCH /stories/:id/redact
router.patch(
  "/:id/redact",
  authenticateAdmin,
  validate({ body: redactSchema }),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { content } = req.body;
    const adminId = req.admin!.id;

    const story = await Story.findById(id);
    if (!story) {
      sendError(res, 404, "NOT_FOUND", "Story not found");
      return;
    }

    story.content = content;
    story.redactedBy = adminId;
    story.redactedAt = new Date();
    await story.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "redact_story",
      entity: "Story",
      entityId: story._id.toString(),
    });

    sendSuccess(res, {
      content: story.content,
      redactedBy: story.redactedBy,
      redactedAt: story.redactedAt,
    });
  })
);

// GET /stories/removal-requests
router.get(
  "/removal-requests",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const stories = await Story.find({
      removalRequestedAt: { $exists: true },
      status: { $ne: "removed" },
    })
      .select("-removalTokenHash")
      .sort({ removalRequestedAt: -1 })
      .lean();

    sendSuccess(res, {
      stories: stories.map((story) => ({
        id: story._id.toString(),
        content: story.content,
        purpose: story.purpose,
        language: story.language,
        status: story.status,
        removalRequestedAt: story.removalRequestedAt,
        createdAt: story.createdAt,
      })),
    });
  })
);

// PATCH /stories/:id/process-removal
router.patch(
  "/:id/process-removal",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const adminId = req.admin!.id;

    const story = await Story.findById(id);
    if (!story) {
      sendError(res, 404, "NOT_FOUND", "Story not found");
      return;
    }

    if (!story.removalRequestedAt) {
      sendError(res, 400, "NO_REMOVAL_REQUEST", "No removal request for this story");
      return;
    }

    story.status = "removed";
    await story.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "process_story_removal",
      entity: "Story",
      entityId: story._id.toString(),
    });

    sendSuccess(res, { status: story.status });
  })
);

export default router;
