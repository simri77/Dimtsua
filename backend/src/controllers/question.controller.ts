import type { Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';
import { Question } from '../models/Question.js';
import {
  answerQuestion,
  createQuestion,
  getQuestionByReferenceCode,
  listAnsweredQuestions,
} from '../services/question.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const createQuestionSchema = z.object({
  text: z.string().trim().min(5).max(1500),
  language: z.enum(['am', 'om', 'en']).default('am'),
});

export const listQuestionsQuerySchema = z.object({
  language: z.enum(['am', 'om', 'en']).optional(),
});

export const questionCodeParamSchema = z.object({
  code: z.string().trim().min(4).max(32),
});

export const answerQuestionSchema = z.object({
  answer: z.string().trim().min(5).max(4000),
  isGeneralInfoLabel: z.boolean().default(true),
});

export const submitQuestion = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as z.infer<typeof createQuestionSchema>;
  const created = await createQuestion(body);
  sendSuccess(res, created, 201);
});

export const getPublicQuestions = asyncHandler(async (req: Request, res: Response) => {
  const filter = req.query as z.infer<typeof listQuestionsQuerySchema>;
  const questions = await listAnsweredQuestions(filter);
  sendSuccess(res, { questions });
});

export const getQuestionStatus = asyncHandler(async (req: Request, res: Response) => {
  const { code } = req.params as z.infer<typeof questionCodeParamSchema>;
  const question = await getQuestionByReferenceCode(code);
  sendSuccess(res, { question });
});

export const adminListPendingQuestions = asyncHandler(async (_req: Request, res: Response) => {
  const questions = await Question.find({ status: 'pending' })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  sendSuccess(res, { questions });
});

export const adminAnswerQuestion = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }
  const { answer, isGeneralInfoLabel } = req.body as z.infer<typeof answerQuestionSchema>;
  const question = await answerQuestion(
    req.params.id ?? '',
    answer,
    req.user.id,
    isGeneralInfoLabel,
  );
  sendSuccess(res, { question });
});
