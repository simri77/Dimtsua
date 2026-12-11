import { Router } from 'express';
import * as storyController from '../controllers/story.controller.js';
import { publicSubmitLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get(
  '/',
  validate({ query: storyController.listStoriesQuerySchema }),
  storyController.getPublicStories,
);
router.post(
  '/',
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
