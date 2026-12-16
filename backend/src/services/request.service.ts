import { Types } from 'mongoose';
import bcrypt from 'bcrypt';
import { randomBytes } from 'node:crypto';
import { AppError } from '../middleware/errorHandler.js';
import { AuditLog } from '../models/AuditLog.js';
import { Organization } from '../models/Organization.js';
import { User } from '../models/User.js';
import { SupportRequest, type SupportRequestStatus } from '../models/SupportRequest.js';
import {
  decryptContactDetails,
  encryptContactDetails,
  generateReferenceCode,
  hashSensitiveToken,
} from '../utils/crypto.js';

export interface CreateSupportRequestInput {
  supportType: string;
  message: string;
  audioUrl?: string;
  contactDetails?: string;
  safeContactTime?: string;
  consentToShare: boolean;
  organizationId?: string;
}

/**
 * Pure domain guard: a request can ONLY be referred to an organization
 * if the user explicitly gave consent (consentToShare === true).
 */
export function assertReferralConsent(consentToShare: boolean): void {
  if (consentToShare !== true) {
    throw new AppError(
      403,
      'CONSENT_REQUIRED',
      'Support request cannot be referred to an organization without explicit consentToShare.',
    );
  }
}

export async function createSupportRequest(input: CreateSupportRequestInput) {
  let targetOrgId: Types.ObjectId | undefined;

  if (input.organizationId) {
    assertReferralConsent(input.consentToShare);

    if (!Types.ObjectId.isValid(input.organizationId)) {
      throw new AppError(400, 'INVALID_ORG_ID', 'Invalid organization identifier');
    }
    const org = await Organization.findOne({
      _id: input.organizationId,
      status: 'verified',
    }).lean();
    if (!org) {
      throw new AppError(404, 'ORG_NOT_FOUND', 'Verified organization not found');
    }
    targetOrgId = new Types.ObjectId(input.organizationId);
  }

  const plainReferenceCode = generateReferenceCode();
  const referenceCodeHash = hashSensitiveToken(plainReferenceCode, true);

  const initialStatus: SupportRequestStatus = targetOrgId ? 'referred' : 'submitted';
  const encryptedContact = input.contactDetails
    ? encryptContactDetails(input.contactDetails)
    : undefined;

  const username = `hv${randomBytes(8).toString('hex')}`;
  const password = randomBytes(18).toString('base64url');
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    username,
    passwordHash,
    role: 'user',
  });

  try {
    const created = await SupportRequest.create({
      userId: user._id,
      referenceCodeHash,
      supportType: input.supportType,
      message: input.message,
      audioUrl: input.audioUrl,
      contactDetails: encryptedContact,
      safeContactTime: input.safeContactTime,
      consentToShare: input.consentToShare,
      organizationId: targetOrgId,
      status: initialStatus,
      updates: [
        {
          status: initialStatus,
          note: targetOrgId
            ? 'Request submitted and referred with consent'
            : 'Request submitted anonymously',
        },
      ],
    });

    return {
      id: created._id.toString(),
      referenceCode: plainReferenceCode,
      status: created.status,
      createdAt: created.createdAt,
      credentials: { username, password },
    };
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }
}

export async function getSupportRequestStatusByCode(plainCode: string) {
  const codeHash = hashSensitiveToken(plainCode, true);
  const request = await SupportRequest.findOne({ referenceCodeHash: codeHash })
    .select('supportType status consentToShare organizationId updates createdAt updatedAt')
    .populate('organizationId', 'name location.city')
    .lean();

  if (!request) {
    throw new AppError(404, 'REQUEST_NOT_FOUND', 'No request matches that reference code');
  }

  return {
    supportType: request.supportType,
    status: request.status,
    consentToShare: request.consentToShare,
    organization: request.organizationId ?? null,
    updates: request.updates.map((u) => ({
      status: u.status,
      note: u.note,
      createdAt: u.createdAt,
    })),
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
  };
}

export async function withdrawSupportRequestByCode(plainCode: string) {
  const codeHash = hashSensitiveToken(plainCode, true);
  const request = await SupportRequest.findOne({ referenceCodeHash: codeHash });

  if (!request) {
    throw new AppError(404, 'REQUEST_NOT_FOUND', 'No request matches that reference code');
  }

  if (request.status === 'withdrawn') {
    return { status: request.status, updatedAt: request.updatedAt };
  }

  request.status = 'withdrawn';
  request.contactDetails = undefined;
  request.safeContactTime = undefined;
  request.organizationId = undefined;
  request.assignedTo = undefined;
  request.updates.push({
    status: 'withdrawn',
    note: 'Withdrawn by requester',
    createdAt: new Date(),
  });

  await request.save();
  return { status: request.status, updatedAt: request.updatedAt };
}

export async function getOwnedSupportRequest(requestId: string, userId: string) {
  if (!Types.ObjectId.isValid(requestId)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid support request identifier');
  }

  const request = await SupportRequest.findOne({ _id: requestId, userId })
    .select(
      'supportType message audioUrl safeContactTime status consentToShare organizationId updates notes createdAt updatedAt',
    )
    .populate('organizationId', 'name location.city')
    .lean();

  if (!request) {
    throw new AppError(404, 'REQUEST_NOT_FOUND', 'Support request not found');
  }

  return request;
}

export async function addOwnedSupportRequestNote(requestId: string, userId: string, text: string) {
  if (!Types.ObjectId.isValid(requestId)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid support request identifier');
  }

  const request = await SupportRequest.findOne({ _id: requestId, userId });
  if (!request) {
    throw new AppError(404, 'REQUEST_NOT_FOUND', 'Support request not found');
  }

  if (request.status === 'withdrawn' || request.status === 'closed') {
    throw new AppError(409, 'INVALID_STATE', 'Cannot update a withdrawn or closed request');
  }

  request.notes.push({ text, createdAt: new Date() });
  await request.save();
  return request.notes.at(-1);
}

export async function withdrawOwnedSupportRequest(requestId: string, userId: string) {
  if (!Types.ObjectId.isValid(requestId)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid support request identifier');
  }

  const request = await SupportRequest.findOne({ _id: requestId, userId });
  if (!request) {
    throw new AppError(404, 'REQUEST_NOT_FOUND', 'Support request not found');
  }

  if (request.status === 'withdrawn') {
    return { status: request.status, updatedAt: request.updatedAt };
  }

  if (request.status === 'closed') {
    throw new AppError(409, 'INVALID_STATE', 'Cannot withdraw a closed request');
  }

  request.status = 'withdrawn';
  request.contactDetails = undefined;
  request.safeContactTime = undefined;
  request.organizationId = undefined;
  request.assignedTo = undefined;
  request.updates.push({
    status: 'withdrawn',
    note: 'Withdrawn by requester',
    createdAt: new Date(),
  });
  await request.save();
  return { status: request.status, updatedAt: request.updatedAt };
}

export async function referSupportRequest(
  requestId: string,
  organizationId: string,
  actorId: string,
) {
  if (!Types.ObjectId.isValid(requestId) || !Types.ObjectId.isValid(organizationId)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid request or organization identifier');
  }

  const request = await SupportRequest.findById(requestId);
  if (!request) {
    throw new AppError(404, 'REQUEST_NOT_FOUND', 'Support request not found');
  }

  // Enforce consent rule in service layer
  assertReferralConsent(request.consentToShare);

  if (request.status === 'withdrawn' || request.status === 'closed') {
    throw new AppError(409, 'INVALID_STATE', 'Cannot refer a withdrawn or closed request');
  }

  const org = await Organization.findOne({ _id: organizationId, status: 'verified' }).lean();
  if (!org) {
    throw new AppError(404, 'ORG_NOT_FOUND', 'Verified organization not found');
  }

  request.organizationId = new Types.ObjectId(organizationId);
  request.status = 'referred';
  request.updates.push({
    status: 'referred',
    note: `Referred to ${org.name}`,
    updatedBy: new Types.ObjectId(actorId),
    createdAt: new Date(),
  });

  await request.save();

  await AuditLog.create({
    actorId: new Types.ObjectId(actorId),
    action: 'REFER_SUPPORT_REQUEST',
    entity: 'SupportRequest',
    entityId: request._id.toString(),
  });

  return request;
}

export async function getConfidentialRequestForStaff(
  requestId: string,
  actor: { id: string; role: 'admin' | 'org_admin' | 'volunteer'; organizationId?: string },
) {
  if (!Types.ObjectId.isValid(requestId)) {
    throw new AppError(400, 'INVALID_ID', 'Invalid support request identifier');
  }

  const request = await SupportRequest.findById(requestId).select('+contactDetails').lean();
  if (!request) {
    throw new AppError(404, 'REQUEST_NOT_FOUND', 'Support request not found');
  }

  if (actor.role === 'org_admin') {
    if (!actor.organizationId || request.organizationId?.toString() !== actor.organizationId) {
      throw new AppError(403, 'ORG_SCOPE_FORBIDDEN', 'Access restricted to your organization');
    }
  } else if (actor.role === 'volunteer') {
    if (request.assignedTo?.toString() !== actor.id) {
      throw new AppError(
        403,
        'ASSIGNED_SCOPE_FORBIDDEN',
        'Volunteers can only view assigned requests',
      );
    }
  }

  await AuditLog.create({
    actorId: new Types.ObjectId(actor.id),
    action: 'VIEW_CONFIDENTIAL_REQUEST',
    entity: 'SupportRequest',
    entityId: request._id.toString(),
  });

  return {
    id: request._id.toString(),
    supportType: request.supportType,
    message: request.message,
    audioUrl: request.audioUrl,
    contactDetails: request.contactDetails
      ? decryptContactDetails(request.contactDetails)
      : undefined,
    safeContactTime: request.safeContactTime,
    consentToShare: request.consentToShare,
    organizationId: request.organizationId?.toString(),
    assignedTo: request.assignedTo?.toString(),
    status: request.status,
    updates: request.updates,
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
  };
}
