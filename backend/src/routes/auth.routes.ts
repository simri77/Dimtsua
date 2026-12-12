import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticateStaff } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post('/login', authLimiter, validate({ body: authController.loginSchema }), authController.login);
router.post('/refresh', authLimiter, authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', authenticateStaff, authController.me);
router.post(
  '/change-password',
  authenticateStaff,
  validate({ body: authController.changePasswordSchema }),
  authController.changePassword,
);

export default router;
