import { Router } from 'express';
import * as orgController from '../controllers/organization.controller.js';
import * as applicationController from '../controllers/organizationApplication.controller.js';
import { publicSubmitLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get(
  '/',
  validate({ query: orgController.listOrganizationsQuerySchema }),
  orgController.listPublicOrganizations,
);
router.post(
  '/apply',
  publicSubmitLimiter,
  validate({ body: applicationController.organizationApplicationSchema }),
  applicationController.submitApplication,
);

router.get(
  '/application/:id',
  validate({
    params: applicationController.applicationParamSchema,
    query: applicationController.referenceTokenQuerySchema,
  }),
  applicationController.getApplicationStatus,
);
router.put(
  '/application/:id',
  publicSubmitLimiter,
  validate({
    params: applicationController.applicationParamSchema,
    query: applicationController.referenceTokenQuerySchema,
    body: applicationController.reapplyOrganizationApplicationSchema,
  }),
  applicationController.reapplyApplication,
);

router.get('/:id', orgController.getPublicOrganization);

export default router;
