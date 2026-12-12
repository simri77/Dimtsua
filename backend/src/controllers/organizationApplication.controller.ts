import type { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  submitOrganizationApplication,
  getOrganizationApplicationStatus,
  reapplyOrganizationApplication,
} from '../services/organizationApplication.service.js';

export const organizationApplicationSchema = z.object({
  organizationName: z.string().trim().min(2).max(200),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(40),
  organizationType: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10).max(2000),
  address: z.string().trim().min(2).max(250),
  servicesOffered: z.array(z.string().trim().min(1)).default([]),
  languages: z.array(z.string().trim().min(1)).default([]),
  contactPerson: z
    .object({
      name: z.string().trim().max(100).optional(),
      position: z.string().trim().max(100).optional(),
    })
    .optional(),
  verificationDocs: z.array(z.string().trim().min(1).max(500)).optional(),
  region: z.string().trim().max(100).optional(),
  city: z.string().trim().max(100).optional(),
  location: z
    .object({
      type: z.literal('Point'),
      coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]),
    })
    .optional(),
  operatingHours: z.string().trim().max(200).optional(),
});

export const reapplyOrganizationApplicationSchema = organizationApplicationSchema;
export const referenceTokenQuerySchema = z.object({
  referenceToken: z.string().trim().min(1),
});
export const applicationParamSchema = z.object({
  id: z.string().trim().min(1),
});

export const submitApplication = asyncHandler(async (req: Request, res: Response) => {
  const input = organizationApplicationSchema.parse(req.body);
  const application = await submitOrganizationApplication(input);

  sendSuccess(
    res,
    {
      application,
      message:
        'Save your application ID and reference token. They are required to check your status.',
    },
    201,
  );
});

export const getApplicationStatus = asyncHandler(async (req: Request, res: Response) => {
  const referenceToken = z.string().min(1).parse(req.query.referenceToken);
  const application = await getOrganizationApplicationStatus(req.params.id ?? '', referenceToken);

  sendSuccess(res, { application });
});

export const reapplyApplication = asyncHandler(async (req: Request, res: Response) => {
  const referenceToken = z.string().min(1).parse(req.query.referenceToken);
  const input = reapplyOrganizationApplicationSchema.parse(req.body);
  const application = await reapplyOrganizationApplication(req.params.id ?? '', referenceToken, input);
  sendSuccess(res, { application });
});
