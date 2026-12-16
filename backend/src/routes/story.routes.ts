import { Router } from 'express';
import * as storyController from '../controllers/story.controller.js';
import { authenticateUser } from '../middleware/auth.js';
import { publicSubmitLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get(
  '/',
  authenticateUser,
  validate({ query: storyController.listStoriesQuerySchema }),
  storyController.getPublicStories,
);

router.get('/my', authenticateUser, storyController.getMyStories);

router.post(
  '/',
  authenticateUser,
  publicSubmitLimiter,
  validate({ body: storyController.createStorySchema }),
  storyController.submitStory,
);

router.post(
  '/:id/remove',
  publicSubmitLimiter,
  validate({ body: storyController.removeStorySchema }),
  storyController.removeOwnStory,
);

export default router;
