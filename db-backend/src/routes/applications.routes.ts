import { Router } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { AuditLog, Organization, OrganizationApplication, User } from '../models/index.js';
import { ORGANIZATION_SERVICES } from '../models/Organization.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateTemporaryPassword } from '../utils/crypto.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  search: z.string().trim().max(200).optional(),
});

const idParamsSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid application identifier'),
});

const rejectBodySchema = z.object({
  reason: z.string().trim().min(1, 'Reason is required').max(1000),
});

const applicationFields =
  'organizationName email phone organizationType description address servicesOffered languages contactPerson verificationDocs region city location operatingHours organizationId adminNote status reviewedAt reviewedBy rejectionReason createdAt updatedAt';

router.get(
  '/',
  authenticateAdmin,
  validate({ query: listQuerySchema }),
  asyncHandler(async (req, res) => {
    const { page, limit, status, search } = listQuerySchema.parse(req.query);
    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { organizationName: { $regex: escapedSearch, $options: 'i' } },
        { email: { $regex: escapedSearch, $options: 'i' } },
        { organizationType: { $regex: escapedSearch, $options: 'i' } },
        { city: { $regex: escapedSearch, $options: 'i' } },
        { region: { $regex: escapedSearch, $options: 'i' } },
      ];
    }

    const [applications, total] = await Promise.all([
      OrganizationApplication.find(filter)
        .select(applicationFields)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      OrganizationApplication.countDocuments(filter),
    ]);

    sendSuccess(res, {
      applications: applications.map((application) => ({
        id: application._id.toString(),
        organizationName: application.organizationName,
        email: application.email,
        phone: application.phone,
        organizationType: application.organizationType,
        city: application.city,
        region: application.region,
        status: application.status,
        createdAt: application.createdAt,
      })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  }),
);

router.get(
  '/:id',
  authenticateAdmin,
  validate({ params: idParamsSchema }),
  asyncHandler(async (req, res) => {
    const application = await OrganizationApplication.findById(req.params.id)
      .select(applicationFields)
      .lean();
    if (!application) {
      throw new AppError(404, 'APPLICATION_NOT_FOUND', 'Application not found');
    }

    sendSuccess(res, {
      id: application._id.toString(),
      organizationName: application.organizationName,
      email: application.email,
      phone: application.phone,
      organizationType: application.organizationType,
      description: application.description,
      address: application.address,
      servicesOffered: application.servicesOffered,
      languages: application.languages,
      contactPerson: application.contactPerson,
      verificationDocs: application.verificationDocs,
      region: application.region,
      city: application.city,
      location: application.location,
      operatingHours: application.operatingHours,
      organizationId: application.organizationId?.toString(),
      adminNote: application.adminNote,
      status: application.status,
      reviewedAt: application.reviewedAt,
      reviewedBy: application.reviewedBy?.toString(),
      rejectionReason: application.rejectionReason,
      createdAt: application.createdAt,
      updatedAt: application.updatedAt,
    });
  }),
);

router.patch(
  '/:id/approve',
  authenticateAdmin,
  validate({ params: idParamsSchema }),
  asyncHandler(async (req, res) => {
    const application = await OrganizationApplication.findById(req.params.id)
      .select(applicationFields)
      .lean();
    if (!application) {
      throw new AppError(404, 'APPLICATION_NOT_FOUND', 'Application not found');
    }
    if (application.status !== 'pending') {
      throw new AppError(409, 'APPLICATION_ALREADY_REVIEWED', 'Application is not pending');
    }

    if (await User.exists({ email: application.email })) {
      throw new AppError(409, 'EMAIL_ALREADY_REGISTERED', 'A user with this email already exists');
    }
    if (await Organization.exists({ email: application.email })) {
      throw new AppError(
        409,
        'EMAIL_ALREADY_REGISTERED',
        'An organization with this email already exists',
      );
    }

    const temporaryPassword = generateTemporaryPassword();
    const passwordHash = await bcrypt.hash(temporaryPassword, 12);
    const now = new Date();
    let organizationId: string | undefined;
    let userId: string | undefined;
    let applicationApproved = false;

    try {
      const location = {
        region: application.region,
        city: application.city,
        address: application.address,
        ...(application.location ? { point: application.location } : {}),
      };
      const organization = await Organization.create({
        name: application.organizationName,
        email: application.email,
        phone: application.phone,
        organizationType: application.organizationType,
        description: application.description,
        services: (application.servicesOffered ?? []).filter((service) =>
          ORGANIZATION_SERVICES.includes(service as (typeof ORGANIZATION_SERVICES)[number]),
        ),
        servicesOffered: application.servicesOffered ?? [],
        languages: application.languages ?? [],
        contactPerson: application.contactPerson,
        location,
        operatingHours: application.operatingHours,
        contacts: { phone: application.phone, email: application.email },
        verificationDocs: application.verificationDocs ?? [],
        status: 'verified',
        lastCheckedAt: now,
      });
      organizationId = organization._id.toString();

      const user = await User.create({
        name: application.contactPerson?.name || application.organizationName,
        email: application.email,
        passwordHash,
        role: 'org_admin',
        organizationId: organization._id,
        isActive: true,
        mustChangePassword: true,
      });
      userId = user._id.toString();

      const updatedApplication = await OrganizationApplication.findOneAndUpdate(
        { _id: application._id, status: 'pending' },
        {
          $set: {
            status: 'approved',
            reviewedAt: now,
            reviewedBy: req.admin!.id,
            organizationId: organization._id,
          },
        },
        { new: true },
      );
      if (!updatedApplication) {
        throw new AppError(409, 'APPLICATION_ALREADY_REVIEWED', 'Application is not pending');
      }
      applicationApproved = true;

      await AuditLog.create({
        actorId: req.admin!.id,
        action: 'approve_organization_application',
        entity: 'OrganizationApplication',
        entityId: application._id.toString(),
      });
    } catch (error) {
      if (applicationApproved) {
        await OrganizationApplication.updateOne(
          { _id: application._id, status: 'approved', organizationId },
          {
            $set: { status: 'pending', reviewedAt: null, reviewedBy: null },
            $unset: { organizationId: 1 },
          },
        );
      }
      const cleanup = await Promise.allSettled([
        userId ? User.deleteOne({ _id: userId }) : Promise.resolve(),
        organizationId ? Organization.deleteOne({ _id: organizationId }) : Promise.resolve(),
      ]);
      const cleanupError = cleanup.find(
        (result): result is PromiseRejectedResult => result.status === 'rejected',
      );
      if (cleanupError) {
        throw new AggregateError(
          [error, cleanupError.reason],
          'Application approval failed and compensating cleanup was incomplete',
        );
      }
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new AppError(
          409,
          'EMAIL_ALREADY_REGISTERED',
          'An organization or user with this email already exists',
        );
      }
      throw error;
    }

    sendSuccess(res, {
      applicationId: application._id.toString(),
      organizationId,
      userId,
      status: 'approved',
      temporaryPassword,
      organizerPortalUrl: env.ORGANIZER_PORTAL_URL,
    });
  }),
);

router.patch(
  '/:id/reject',
  authenticateAdmin,
  validate({ params: idParamsSchema, body: rejectBodySchema }),
  asyncHandler(async (req, res) => {
    const { reason } = req.body as z.infer<typeof rejectBodySchema>;
    const reviewedAt = new Date();
    const application = await OrganizationApplication.findOneAndUpdate(
      { _id: req.params.id, status: 'pending' },
      {
        $set: {
          status: 'rejected',
          rejectionReason: reason,
          reviewedAt,
          reviewedBy: req.admin!.id,
        },
      },
      { new: true },
    );
    if (!application) {
      const exists = await OrganizationApplication.exists({ _id: req.params.id });
      if (!exists) {
        throw new AppError(404, 'APPLICATION_NOT_FOUND', 'Application not found');
      }
      throw new AppError(409, 'APPLICATION_ALREADY_REVIEWED', 'Application is not pending');
    }

    try {
      await AuditLog.create({
        actorId: req.admin!.id,
        action: 'reject_organization_application',
        entity: 'OrganizationApplication',
        entityId: application._id.toString(),
      });
    } catch (error) {
      await OrganizationApplication.updateOne(
        { _id: application._id, status: 'rejected', reviewedBy: req.admin!.id },
        { $set: { status: 'pending', rejectionReason: null, reviewedAt: null, reviewedBy: null } },
      );
      throw error;
    }

    sendSuccess(res, { applicationId: application._id.toString(), status: 'rejected' });
  }),
);

export default router;
