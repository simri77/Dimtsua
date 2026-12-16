import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticateSession, authenticateUser } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post(
  '/login',
  authLimiter,
  validate({ body: authController.loginSchema }),
  authController.login,
);

router.post(
  '/user/login',
  authLimiter,
  validate({ body: authController.userLoginSchema }),
  authController.userLogin,
);

router.post('/refresh', authLimiter, authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', authenticateSession, authController.me);
router.get('/user/me', authenticateUser, authController.me);

export default router;
