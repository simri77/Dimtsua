import { Router } from 'express';
import { z } from 'zod';
import { Organization, Story, Question, SafetyReport, SupportRequest } from '../models/index.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { env } from '../config/env.js';

const router = Router();

// Validation schema for query params
const statsQuerySchema = z.object({
  organizationId: z.string().optional(),
});

// GET /stats
router.get(
  '/',
  authenticateAdmin,
  validate({ query: statsQuerySchema }),
  asyncHandler(async (req, res) => {
    const { organizationId } = req.query;

    // Pending organizations
    const pendingOrgs = await Organization.countDocuments({ status: 'pending' });

    // Pending stories
    const pendingStories = await Story.countDocuments({ status: 'pending' });

    // Unanswered questions
    const unansweredQuestions = await Question.countDocuments({ status: 'pending' });

    // Open safety reports
    const openSafetyReports = await SafetyReport.countDocuments({ status: 'open' });

    // Overdue re-checks (verified orgs not checked in ORG_RECHECK_DAYS)
    const overdueDate = new Date();
    overdueDate.setDate(overdueDate.getDate() - env.ORG_RECHECK_DAYS);
    const overdueRechecks = await Organization.countDocuments({
      status: 'verified',
      lastCheckedAt: { $lt: overdueDate },
    });

    // Verified organizations
    const verifiedOrgs = await Organization.countDocuments({ status: 'verified' });

    // Request counts by status (admin sees only non-sensitive fields)
    const requestStatusCounts = await SupportRequest.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const requestCountsByStatus: Record<string, number> = {};
    for (const item of requestStatusCounts) {
      requestCountsByStatus[item._id] = item.count;
    }

    // Requests referred with consent
    const referredWithConsent = await SupportRequest.countDocuments({
      status: { $in: ['referred', 'in_review', 'responded', 'closed'] },
      consentToShare: true,
    });

    // Average time from request to first response
    const avgResponseTime = await SupportRequest.aggregate([
      {
        $match: {
          status: { $in: ['responded', 'closed'] },
          'updates.0': { $exists: true },
        },
      },
      {
        $project: {
          createdAt: 1,
          firstResponseTime: {
            $arrayElemAt: ['$updates.createdAt', 0],
          },
        },
      },
      {
        $project: {
          responseHours: {
            $divide: [
              { $subtract: ['$firstResponseTime', '$createdAt'] },
              1000 * 60 * 60,
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          avgHours: { $avg: '$responseHours' },
        },
      },
    ]);

    const overallAvgHours = avgResponseTime[0]?.avgHours ?? 0;

    // Per-organization average response time
    const orgAvgResponseTime = await SupportRequest.aggregate([
      {
        $match: {
          status: { $in: ['responded', 'closed'] },
          organizationId: { $exists: true },
        },
      },
      {
        $lookup: {
          from: 'organizations',
          localField: 'organizationId',
          foreignField: '_id',
          as: 'org',
        },
      },
      {
        $unwind: '$org',
      },
      {
        $project: {
          orgId: '$organizationId',
          orgName: '$org.name',
          createdAt: 1,
          firstResponseTime: {
            $arrayElemAt: ['$updates.createdAt', 0],
          },
        },
      },
      {
        $project: {
          orgId: 1,
          orgName: 1,
          responseHours: {
            $divide: [
              { $subtract: ['$firstResponseTime', '$createdAt'] },
              1000 * 60 * 60,
            ],
          },
        },
      },
      {
        $group: {
          _id: '$orgId',
          orgName: { $first: '$orgName' },
          avgHours: { $avg: '$responseHours' },
          requestCount: { $sum: 1 },
        },
      },
    ]);

    sendSuccess(res, {
      pendingOrganizations: pendingOrgs,
      pendingStories,
      unansweredQuestions,
      openSafetyReports,
      overdueRechecks,
      verifiedOrganizations: verifiedOrgs,
      requestCountsByStatus,
      referredWithConsent,
      averageResponseTimeHours: Math.round(overallAvgHours * 10) / 10,
      organizationResponseTimes: orgAvgResponseTime.map((item) => ({
        organizationId: item._id?.toString(),
        organizationName: item.orgName,
        averageResponseTimeHours: Math.round(item.avgHours * 10) / 10,
        requestCount: item.requestCount,
      })),
    });
  }),
);

export default router;
