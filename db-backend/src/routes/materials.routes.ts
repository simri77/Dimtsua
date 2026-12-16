import { Router } from "express";
import { z } from "zod";
import { Material, AuditLog } from "../models/index.js";
import { authenticateAdmin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess, sendError } from "../utils/response.js";

const router = Router();

// Validation schemas
const materialsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  language: z.enum(["am", "om", "en"]).optional(),
  category: z.string().optional(),
  status: z.enum(["draft", "published"]).optional(),
});

const materialSchema = z.object({
  title: z.string().min(1).max(200),
  body: z.string().min(1).max(10000),
  language: z.enum(["am", "om", "en"]),
  category: z.enum(["harassment", "rights", "how_to_report", "where_to_go", "supporting_a_friend"]),
  status: z.enum(["draft", "published"]).default("draft"),
});

const updateMaterialSchema = materialSchema.partial();

// GET /materials
router.get(
  "/",
  authenticateAdmin,
  validate({ query: materialsQuerySchema }),
  asyncHandler(async (req, res) => {
    const { page, limit, language, category, status } = materialsQuerySchema.parse(req.query);

    const filter: Record<string, any> = {};
    if (language) filter.language = language;
    if (category) filter.category = category;
    if (status) filter.status = status;

    const skip = (page - 1) * limit;

    const [materials, total] = await Promise.all([
      Material.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Material.countDocuments(filter),
    ]);

    sendSuccess(res, {
      materials: materials.map((m) => ({
        id: m._id.toString(),
        title: m.title,
        body: m.body,
        language: m.language,
        category: m.category,
        status: m.status,
        createdAt: m.createdAt,
        updatedAt: m.updatedAt,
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

// POST /materials
router.post(
  "/",
  authenticateAdmin,
  validate({ body: materialSchema }),
  asyncHandler(async (req, res) => {
    const { title, body, language, category, status } = req.body;
    const adminId = req.admin!.id;

    const material = await Material.create({
      title,
      body,
      language,
      category,
      status,
    });

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "create_material",
      entity: "Material",
      entityId: material._id.toString(),
    });

    sendSuccess(
      res,
      {
        id: material._id.toString(),
        title: material.title,
        body: material.body,
        language: material.language,
        category: material.category,
        status: material.status,
        createdAt: material.createdAt,
      },
      201
    );
  })
);

// GET /materials/:id
router.get(
  "/:id",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const material = await Material.findById(req.params.id).lean();
    if (!material) {
      sendError(res, 404, "NOT_FOUND", "Material not found");
      return;
    }

    sendSuccess(res, {
      id: material._id.toString(),
      title: material.title,
      body: material.body,
      language: material.language,
      category: material.category,
      status: material.status,
      createdAt: material.createdAt,
      updatedAt: material.updatedAt,
    });
  })
);

// PATCH /materials/:id
router.patch(
  "/:id",
  authenticateAdmin,
  validate({ body: updateMaterialSchema }),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const adminId = req.admin!.id;

    const material = await Material.findById(id);
    if (!material) {
      sendError(res, 404, "NOT_FOUND", "Material not found");
      return;
    }

    Object.assign(material, req.body);
    await material.save();

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "update_material",
      entity: "Material",
      entityId: material._id.toString(),
    });

    sendSuccess(res, {
      id: material._id.toString(),
      title: material.title,
      body: material.body,
      language: material.language,
      category: material.category,
      status: material.status,
      updatedAt: material.updatedAt,
    });
  })
);

// DELETE /materials/:id
router.delete(
  "/:id",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const adminId = req.admin!.id;

    const material = await Material.findById(id);
    if (!material) {
      sendError(res, 404, "NOT_FOUND", "Material not found");
      return;
    }

    await Material.deleteOne({ _id: id });

    // Audit log
    await AuditLog.create({
      actorId: adminId,
      action: "delete_material",
      entity: "Material",
      entityId: id,
    });

    sendSuccess(res, null);
  })
);

export default router;
