import type { Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import { STORY_PURPOSES, Story } from '../models/Story.js';
import {
  createStory,
  listApprovedStories,
  listOwnStories,
  moderateStory,
  removeStoryByToken,
} from '../services/story.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const createStorySchema = z.object({
  content: z.string().trim().min(10).max(5000),
  purpose: z.enum(STORY_PURPOSES).default('sharing'),
  language: z.enum(['am', 'om', 'en']).default('am'),
});

export const listStoriesQuerySchema = z.object({
  language: z.enum(['am', 'om', 'en']).optional(),
  purpose: z.enum(STORY_PURPOSES).optional(),
});

export const moderateStorySchema = z.object({
  status: z.enum(['approved', 'rejected', 'removed']),
  moderationNote: z.string().trim().max(500).optional(),
});

export const removeStorySchema = z.object({
  removalToken: z.string().trim().min(10),
});

export const submitStory = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user || req.user.role !== 'user') {
    throw new AppError(401, 'UNAUTHORIZED', 'User authentication required');
  }

  const body = req.body as z.infer<typeof createStorySchema>;

  const created = await createStory({
    ...body,
    userId: req.user.id,
  });

  sendSuccess(res, created, 201);
});

export const getPublicStories = asyncHandler(async (req: Request, res: Response) => {
  const filter = req.query as z.infer<typeof listStoriesQuerySchema>;
  const stories = await listApprovedStories(filter);
  sendSuccess(res, { stories });
});

export const getMyStories = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'User authentication required');
  }

  const stories = await listOwnStories(req.user.id);
  sendSuccess(res, { stories });
});

export const removeOwnStory = asyncHandler(async (req: Request, res: Response) => {
  const { removalToken } = req.body as z.infer<typeof removeStorySchema>;
  const result = await removeStoryByToken(req.params.id ?? '', removalToken);
  sendSuccess(res, result);
});

export const adminListStories = asyncHandler(async (req: Request, res: Response) => {
  const status = typeof req.query.status === 'string' ? req.query.status : 'pending';
  const stories = await Story.find({ status }).sort({ createdAt: -1 }).limit(100).lean();
  sendSuccess(res, { stories });
});

export const adminModerateStory = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }

  const { status, moderationNote } = req.body as z.infer<typeof moderateStorySchema>;
  const story = await moderateStory(req.params.id ?? '', status, moderationNote, req.user.id);

  sendSuccess(res, { story });
});
