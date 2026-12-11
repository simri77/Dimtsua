import { Router } from 'express';
import * as requestController from '../controllers/request.controller.js';
import { authenticateStaff } from '../middleware/auth.js';
import { publicSubmitLimiter } from '../middleware/rateLimit.js';
import { requireRoles } from '../middleware/roleGuard.js';
import { validate } from '../middleware/validate.js';

const router = Router();

// Public anonymous endpoints
router.post(
  '/',
  publicSubmitLimiter,
  validate({ body: requestController.createRequestSchema }),
  requestController.submitPublicRequest,
);
router.get(
  '/status/:code',
  validate({ params: requestController.codeParamSchema }),
  requestController.checkPublicRequestStatus,
);
router.post(
  '/:code/withdraw',
  publicSubmitLimiter,
  validate({ params: requestController.codeParamSchema }),
  requestController.withdrawPublicRequest,
);

// Staff-only scoped endpoints
router.get(
  '/',
  authenticateStaff,
  requireRoles('admin', 'org_admin', 'volunteer'),
  requestController.listStaffRequests,
);
router.get(
  '/:id',
  authenticateStaff,
  requireRoles('admin', 'org_admin', 'volunteer'),
  requestController.getStaffRequestDetail,
);
router.patch(
  '/:id/refer',
  authenticateStaff,
  requireRoles('admin'),
  validate({ body: requestController.referRequestSchema }),
  requestController.referStaffRequest,
);

export default router;
