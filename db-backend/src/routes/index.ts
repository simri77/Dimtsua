import { Router } from 'express';
import authRoutes from './auth.routes.js';
import healthRoutes from './health.routes.js';
import statsRoutes from './stats.routes.js';
import organizationsRoutes from './organizations.routes.js';
import storiesRoutes from './stories.routes.js';
import questionsRoutes from './questions.routes.js';
import materialsRoutes from './materials.routes.js';
import safetyReportsRoutes from './safety-reports.routes.js';
import usersRoutes from './users.routes.js';
import auditLogsRoutes from './audit-logs.routes.js';
import applicationsRoutes from './applications.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/health', healthRoutes);
router.use('/stats', statsRoutes);
router.use('/organizations', organizationsRoutes);
router.use('/applications', applicationsRoutes);
router.use('/stories', storiesRoutes);
router.use('/questions', questionsRoutes);
router.use('/materials', materialsRoutes);
router.use('/safety-reports', safetyReportsRoutes);
router.use('/users', usersRoutes);
router.use('/audit-logs', auditLogsRoutes);

export default router;
