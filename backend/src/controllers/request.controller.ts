import type { Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import { SupportRequest } from '../models/SupportRequest.js';
import {
  addOwnedSupportRequestNote,
  createSupportRequest,
  getConfidentialRequestForStaff,
  getOwnedSupportRequest,
  getSupportRequestStatusByCode,
  referSupportRequest,
  withdrawOwnedSupportRequest,
  withdrawSupportRequestByCode,
} from '../services/request.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const createRequestSchema = z.object({
  supportType: z.string().trim().min(2).max(80),
  message: z.string().trim().min(5).max(4000),
  audioUrl: z.string().url().optional(),
  contactDetails: z.string().trim().max(300).optional(),
  safeContactTime: z.string().trim().max(120).optional(),
  consentToShare: z.boolean(),
  organizationId: z.string().trim().optional(),
});

export const codeParamSchema = z.object({
  code: z.string().trim().min(4).max(32),
});

export const referRequestSchema = z.object({
  organizationId: z.string().trim().min(1),
});

export const addRequestNoteSchema = z.object({
  text: z.string().trim().min(1).max(1000),
});

export const requestIdParamSchema = z.object({
  id: z.string().trim().min(1),
});

export const submitPublicRequest = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as z.infer<typeof createRequestSchema>;
  const result = await createSupportRequest(input);
  sendSuccess(res, result, 201);
});

export const checkPublicRequestStatus = asyncHandler(async (req: Request, res: Response) => {
  const { code } = req.params as z.infer<typeof codeParamSchema>;
  const statusView = await getSupportRequestStatusByCode(code);
  sendSuccess(res, statusView);
});

export const withdrawPublicRequest = asyncHandler(async (req: Request, res: Response) => {
  const { code } = req.params as z.infer<typeof codeParamSchema>;
  const result = await withdrawSupportRequestByCode(code);
  sendSuccess(res, result);
});

export const listStaffRequests = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }

  const filter: Record<string, unknown> = {};
  if (req.user.role === 'org_admin') {
    if (!req.user.organizationId) {
      sendSuccess(res, { requests: [] });
      return;
    }
    filter.organizationId = req.user.organizationId;
  } else if (req.user.role === 'volunteer') {
    filter.assignedTo = req.user.id;
  }

  const requests = await SupportRequest.find(filter)
    .select('supportType status consentToShare organizationId assignedTo createdAt updatedAt')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  sendSuccess(res, { requests });
});

export const getMyRequests = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user || req.user.role !== 'user') {
    throw new AppError(401, 'UNAUTHORIZED', 'User authentication required');
  }

  const requests = await SupportRequest.find({ userId: req.user.id })
    .select(
      'supportType message audioUrl safeContactTime status consentToShare organizationId updates notes createdAt updatedAt',
    )
    .populate('organizationId', 'name location.city')
    .sort({ createdAt: -1 })
    .lean();

  sendSuccess(res, { requests });
});

export const getMyRequestDetail = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'User authentication required');
  }

  const request = await getOwnedSupportRequest(req.params.id ?? '', req.user.id);
  sendSuccess(res, { request });
});

export const addMyRequestNote = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'User authentication required');
  }

  const { text } = req.body as z.infer<typeof addRequestNoteSchema>;
  const note = await addOwnedSupportRequestNote(req.params.id ?? '', req.user.id, text);
  sendSuccess(res, { note }, 201);
});

export const withdrawMyRequest = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'User authentication required');
  }

  const result = await withdrawOwnedSupportRequest(req.params.id ?? '', req.user.id);
  sendSuccess(res, result);
});

export const uploadMyRequestAudio = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'User authentication required');
  }
  if (!req.file) {
    throw new AppError(400, 'AUDIO_REQUIRED', 'An audio file is required');
  }

  const request = await SupportRequest.findOne({ _id: req.params.id, userId: req.user.id });
  if (!request) {
    throw new AppError(404, 'REQUEST_NOT_FOUND', 'Support request not found');
  }

  request.audioUrl = `/private/uploads/audio/${req.file.filename}`;
  await request.save();
  sendSuccess(res, { uploaded: true, fileName: req.file.filename }, 201);
});
export const getStaffRequestDetail = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }
  if (req.user.role === 'user') {
    throw new AppError(403, 'STAFF_ACCESS_REQUIRED', 'Staff account required');
  }
  if (req.user.role !== 'admin' && req.user.role !== 'org_admin' && req.user.role !== 'volunteer') {
    throw new AppError(403, 'STAFF_ACCESS_REQUIRED', 'Staff account required');
  }
  const detail = await getConfidentialRequestForStaff(req.params.id ?? '', {
    id: req.user.id,
    role: req.user.role,
    organizationId: req.user.organizationId,
  });
  sendSuccess(res, { request: detail });
});

export const referStaffRequest = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }
  const { organizationId } = req.body as z.infer<typeof referRequestSchema>;
  const updated = await referSupportRequest(req.params.id ?? '', organizationId, req.user.id);
  sendSuccess(res, { request: { id: updated._id.toString(), status: updated.status } });
});
