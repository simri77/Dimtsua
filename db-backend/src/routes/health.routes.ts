import { Router } from 'express';
import { getDatabaseStatus } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';

const router = Router();

router.get('/', (_req, res) => {
  sendSuccess(res, {
    service: 'her-voice-admin-api',
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
