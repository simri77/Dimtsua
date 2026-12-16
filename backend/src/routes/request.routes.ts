import { Router } from 'express';
import * as requestController from '../controllers/request.controller.js';
import { authenticateStaff, authenticateUser } from '../middleware/auth.js';
import { publicSubmitLimiter } from '../middleware/rateLimit.js';
import { requireRoles } from '../middleware/roleGuard.js';
import { validate } from '../middleware/validate.js';
import { audioUpload } from '../middleware/upload.js';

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

// Logged-in user endpoints
router.get('/my', authenticateUser, requestController.getMyRequests);
router.get(
  '/my/:id',
  authenticateUser,
  validate({ params: requestController.requestIdParamSchema }),
  requestController.getMyRequestDetail,
);
router.post(
  '/my/:id/notes',
  authenticateUser,
  publicSubmitLimiter,
  validate({
    params: requestController.requestIdParamSchema,
    body: requestController.addRequestNoteSchema,
  }),
  requestController.addMyRequestNote,
);
router.patch(
  '/my/:id/withdraw',
  authenticateUser,
  validate({ params: requestController.requestIdParamSchema }),
  requestController.withdrawMyRequest,
);

router.post(
  '/my/:id/audio',
  authenticateUser,
  audioUpload.single('audio'),
  requestController.uploadMyRequestAudio,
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
