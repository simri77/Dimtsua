import { Router } from "express";
import { z } from "zod";
import { Types } from "mongoose";
import { Question, AuditLog } from "../models/index.js";
import { authenticateAdmin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess, sendError } from "../utils/response.js";

const router = Router();

// Validation schemas
const questionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(["pending", "answered", "rejected"]).optional(),
  published: z
    .string()
    .transform((val) => val === "true")
    .optional(),
});

const answerSchema = z.object({
  answer: z.string().min(1).max(4000),
  isGeneralInfoLabel: z.boolean().default(true),
  isPublished: z.boolean().default(false),
});

// GET /questions
router.get(
  "/",
  authenticateAdmin,
  validate({ query: questionsQuerySchema }),
  asyncHandler(async (req, res) => {
    const { page, limit, status, published } = questionsQuerySchema.parse(req.query);

    const filter: Record<string, any> = {};
    if (status) filter.status = status;
    if (published !== undefined) filter.isPublished = published;

    const skip = (page - 1) * limit;

    const [questions, total] = await Promise.all([
      Question.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("answeredBy", "name email")
        .lean(),
      Question.countDocuments(filter),
    ]);

    sendSuccess(res, {
      questions: questions.map((q) => ({
        id: q._id.toString(),
        text: q.text,
        language: q.language,
        status: q.status,
        answer: q.answer,
        answeredBy: q.answeredBy,
        isGeneralInfoLabel: q.isGeneralInfoLabel,
        isPublished: q.isPublished,
        createdAt: q.createdAt,
        updatedAt: q.updatedAt,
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

// PATCH /questions/:id/answer
router.patch(
  "/:id/answer",
  authenticateAdmin,
  validate({ body: answerSchema }),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { answer, isGeneralInfoLabel, isPublished } = req.body;
    const adminId = req.admin!.id;

    const question = await Question.findById(id);
    if (!question) {
      sendError(res, 404, "NOT_FOUND", "Question not found");
      return;
    }

    if (question.status === "rejected") {
      sendError(res, 400, "INVALID_STATUS", "Cannot answer rejected questions");
      return;
    }

    question.status = "answered";
    question.answer = answer;
    question.answeredBy = new Types.ObjectId(adminId);
    question.isGeneralInfoLabel = isGeneralInfoLabel;
    question.isPublished = isPublished;
    await question.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "answer_question",
      entity: "Question",
      entityId: question._id.toString(),
    });

    sendSuccess(res, {
      status: question.status,
      answer: question.answer,
      isPublished: question.isPublished,
    });
  })
);

// PATCH /questions/:id/publish
router.patch(
  "/:id/publish",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const adminId = req.admin!.id;

    const question = await Question.findById(id);
    if (!question) {
      sendError(res, 404, "NOT_FOUND", "Question not found");
      return;
    }

    if (question.status !== "answered") {
      sendError(res, 400, "INVALID_STATUS", "Can only publish answered questions");
      return;
    }

    question.isPublished = true;
    await question.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "publish_question",
      entity: "Question",
      entityId: question._id.toString(),
    });

    sendSuccess(res, { isPublished: question.isPublished });
  })
);

// PATCH /questions/:id/unpublish
router.patch(
  "/:id/unpublish",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const adminId = req.admin!.id;

    const question = await Question.findById(id);
    if (!question) {
      sendError(res, 404, "NOT_FOUND", "Question not found");
      return;
    }

    question.isPublished = false;
    await question.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "unpublish_question",
      entity: "Question",
      entityId: question._id.toString(),
    });

    sendSuccess(res, { isPublished: question.isPublished });
  })
);

export default router;
