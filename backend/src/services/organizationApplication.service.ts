import { Types } from 'mongoose';
import { AppError } from '../middleware/errorHandler.js';
import { OrganizationApplication } from '../models/OrganizationApplication.js';
import { Organization } from '../models/Organization.js';
import { generateRemovalToken, hashSensitiveToken } from '../utils/crypto.js';
import { env } from '../config/env.js';

export interface OrganizationApplicationInput {
  organizationName: string;
  email: string;
  phone: string;
  organizationType: string;
  description: string;
  address: string;
  servicesOffered: string[];
  languages: string[];
  contactPerson?: {
    name?: string;
    position?: string;
  };
  verificationDocs?: string[];
  region?: string;
  city?: string;
  location?: {
    type: 'Point';
    coordinates: [number, number];
  };
  operatingHours?: string;
}

export async function submitOrganizationApplication(input: OrganizationApplicationInput) {
  const email = input.email.trim().toLowerCase();

  const existingOrganization = await Organization.findOne({ email }).lean();
  if (existingOrganization) {
    throw new AppError(
      409,
      'EMAIL_ALREADY_REGISTERED',
      'An organization with this email already exists',
    );
  }

  const existingApplication = await OrganizationApplication.findOne({ email }).lean();
  if (existingApplication) {
    throw new AppError(409, 'APPLICATION_EXISTS', 'An application with this email already exists');
  }

  const referenceToken = generateRemovalToken();
  const referenceTokenHash = hashSensitiveToken(referenceToken);

  try {
    const application = await OrganizationApplication.create({
      ...input,
      email,
      referenceTokenHash,
      status: 'pending',
    });

    return {
      applicationId: application._id.toString(),
      referenceToken,
      status: application.status,
      createdAt: application.createdAt,
    };
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
      throw new AppError(
        409,
        'APPLICATION_EXISTS',
        'An application with this email already exists',
      );
    }
    throw error;
  }
}

export async function getOrganizationApplicationStatus(id: string, referenceToken: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid application identifier');
  }

  if (!referenceToken?.trim()) {
    throw new AppError(400, 'REFERENCE_REQUIRED', 'Application reference token is required');
  }

  const referenceTokenHash = hashSensitiveToken(referenceToken);

  const application = await OrganizationApplication.findOne({
    _id: id,
    referenceTokenHash,
  })
    .select('organizationName status reviewedAt rejectionReason createdAt')
    .lean();

  if (!application) {
    throw new AppError(404, 'APPLICATION_NOT_FOUND', 'Application not found');
  }

  const result: Record<string, unknown> = {
    applicationId: application._id.toString(),
    organizationName: application.organizationName,
    status: application.status,
    reviewedAt: application.reviewedAt,
    rejectionReason: application.rejectionReason,
    createdAt: application.createdAt,
  };
  if (application.status === 'approved') {
    result.portalUrl = env.ORGANIZER_PORTAL_URL;
  }
  return result;
}

export async function reapplyOrganizationApplication(
  id: string,
  referenceToken: string,
  input: OrganizationApplicationInput,
) {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid application identifier');
  }
  if (!referenceToken?.trim()) {
    throw new AppError(400, 'REFERENCE_REQUIRED', 'Application reference token is required');
  }

  const referenceTokenHash = hashSensitiveToken(referenceToken);
  const application = await OrganizationApplication.findOne({
    _id: id,
    referenceTokenHash,
  });
  if (!application) {
    throw new AppError(404, 'APPLICATION_NOT_FOUND', 'Application not found');
  }
  if (application.status !== 'rejected') {
    throw new AppError(
      409,
      'APPLICATION_NOT_REJECTED',
      'Only rejected applications can be updated',
    );
  }

  const email = input.email.trim().toLowerCase();
  const existingOrganization = await Organization.findOne({
    email,
    _id: { $ne: application.organizationId ?? undefined },
  }).lean();
  if (existingOrganization) {
    throw new AppError(
      409,
      'EMAIL_ALREADY_REGISTERED',
      'An organization with this email already exists',
    );
  }

  const conflictingApplication = await OrganizationApplication.findOne({
    _id: { $ne: application._id },
    email,
    status: { $in: ['pending', 'approved'] },
  }).lean();
  if (conflictingApplication) {
    throw new AppError(
      409,
      'APPLICATION_EXISTS',
      'An application with this email already exists',
    );
  }

  Object.assign(application, { ...input, email, status: 'pending', rejectionReason: null });
  application.reviewedAt = null;
  application.reviewedBy = undefined;
  await application.save();

  return {
    applicationId: application._id.toString(),
    organizationName: application.organizationName,
    status: application.status,
    reviewedAt: application.reviewedAt,
    rejectionReason: null,
    createdAt: application.createdAt,
  };
}
