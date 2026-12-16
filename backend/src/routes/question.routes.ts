import { Router } from 'express';
import * as questionController from '../controllers/question.controller.js';
import { publicSubmitLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get(
  '/',
  validate({ query: questionController.listQuestionsQuerySchema }),
  questionController.getPublicQuestions,
);
router.post(
  '/',
  publicSubmitLimiter,
  validate({ body: questionController.createQuestionSchema }),
  questionController.submitQuestion,
);
router.get(
  '/status/:code',
  validate({ params: questionController.questionCodeParamSchema }),
  questionController.getQuestionStatus,
);

export default router;
