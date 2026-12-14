import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { randomUUID } from 'node:crypto';
import { createApp } from '../app.js';
import { connectDatabase } from '../config/db.js';
import { AuditLog, Organization, OrganizationApplication, User } from '../models/index.js';
import { signAdminAccessToken } from '../utils/jwt.js';

describe('Organization applications', () => {
  const suffix = randomUUID();
  const adminEmail = `applications-admin-${suffix}@hervoice.local`;
  const applicationEmail = `applicant-${suffix}@example.org`;
  let adminId: string;
  let applicationId: string;
  let rejectedApplicationId: string;
  let existingUserApplicationId: string;
  let adminCookie: string;
  const app = createApp();

  beforeAll(async () => {
    await connectDatabase();
    const admin = await User.create({
      name: 'Application Test Admin',
      email: adminEmail,
      passwordHash: 'not-used-by-token-test',
      role: 'admin',
      isActive: true,
    });
    adminId = admin._id.toString();
    adminCookie = `hv_admin_access=${signAdminAccessToken({ sub: adminId, role: 'admin' })}`;

    const application = await OrganizationApplication.create({
      organizationName: `Application Test ${suffix}`,
      email: applicationEmail,
      phone: '+251911000000',
      organizationType: 'NGO',
      description: 'Confidential community support services for women.',
      address: 'Central Road',
      servicesOffered: ['counseling', 'transport assistance'],
      languages: ['am', 'om'],
      contactPerson: { name: 'Test Coordinator' },
      verificationDocs: ['https://example.org/registration.pdf'],
      region: 'Amhara',
      city: 'Bahir Dar',
      location: { type: 'Point', coordinates: [37.3908, 11.5742] },
      operatingHours: 'Mon-Fri 09:00-17:00',
      referenceTokenHash: `hash-${suffix}`,
    });
    applicationId = application._id.toString();

    const rejectedApplication = await OrganizationApplication.create({
      organizationName: `Rejected Test ${suffix}`,
      email: `rejected-${suffix}@example.org`,
      phone: '+251911000001',
      organizationType: 'NGO',
      description: 'Confidential community support services for women.',
      address: 'South Road',
      servicesOffered: ['health'],
      languages: ['am'],
      referenceTokenHash: `rejected-hash-${suffix}`,
    });
    rejectedApplicationId = rejectedApplication._id.toString();

    const existingUserApplication = await OrganizationApplication.create({
      organizationName: `Existing User Test ${suffix}`,
      email: adminEmail,
      phone: '+251911000002',
      organizationType: 'NGO',
      description: 'Confidential community support services for women.',
      address: 'West Road',
      referenceTokenHash: `existing-user-hash-${suffix}`,
    });
    existingUserApplicationId = existingUserApplication._id.toString();
  });

  afterAll(async () => {
    const applications = [applicationId, rejectedApplicationId, existingUserApplicationId].filter(Boolean);
    const createdApplications = await OrganizationApplication.find({
      _id: { $in: applications },
    }).select('organizationId');
    const organizationIds = createdApplications.flatMap((application) =>
      application.organizationId ? [application.organizationId] : [],
    );
    await Promise.all([
      OrganizationApplication.deleteMany({ _id: { $in: applications } }),
      User.deleteMany({ $or: [{ _id: adminId }, { email: applicationEmail }] }),
      Organization.deleteMany({ _id: { $in: organizationIds } }),
      AuditLog.deleteMany({ actorId: adminId }),
    ]);
    const mongoose = (await import('mongoose')).default;
    await mongoose.disconnect();
  });

  it('approves once, creates a verified organization and temporary-password org_admin', async () => {
    const response = await request(app)
      .patch(`/api/applications/${applicationId}/approve`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      applicationId,
      status: 'approved',
      organizerPortalUrl: 'http://localhost:5175/login',
    });
    expect(response.body.data.temporaryPassword).toHaveLength(12);

    const organization = await Organization.findById(response.body.data.organizationId).lean();
    expect(organization).toMatchObject({
      name: `Application Test ${suffix}`,
      email: applicationEmail,
      status: 'verified',
      servicesOffered: ['counseling', 'transport assistance'],
      languages: ['am', 'om'],
    });
    expect(organization?.lastCheckedAt).toBeInstanceOf(Date);

    const user = await User.findById(response.body.data.userId).select('+passwordHash').lean();
    expect(user).toMatchObject({
      email: applicationEmail,
      role: 'org_admin',
      organizationId: organization?._id,
      isActive: true,
      mustChangePassword: true,
    });
    const bcrypt = (await import('bcrypt')).default;
    expect(await bcrypt.compare(response.body.data.temporaryPassword, user!.passwordHash)).toBe(true);

    const secondApproval = await request(app)
      .patch(`/api/applications/${applicationId}/approve`)
      .set('Cookie', adminCookie);
    expect(secondApproval.status).toBe(409);
  });

  it('rejects without a reason only when a non-empty reason is supplied', async () => {
    const missingReason = await request(app)
      .patch(`/api/applications/${rejectedApplicationId}/reject`)
      .set('Cookie', adminCookie)
      .send({ reason: '   ' });
    expect(missingReason.status).toBe(400);

    const rejected = await request(app)
      .patch(`/api/applications/${rejectedApplicationId}/reject`)
      .set('Cookie', adminCookie)
      .send({ reason: 'Please provide current registration documents.' });
    expect(rejected.status).toBe(200);
    expect(rejected.body.data.status).toBe('rejected');

    const savedApplication = await OrganizationApplication.findById(rejectedApplicationId).lean();
    expect(savedApplication?.rejectionReason).toBe(
      'Please provide current registration documents.',
    );
  });

  it('never returns the reference token hash in application details', async () => {
    const response = await request(app)
      .get(`/api/applications/${applicationId}`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(200);
    expect(response.body.data.referenceTokenHash).toBeUndefined();
  });

  it('refuses approval when an account already exists for the application email', async () => {
    const response = await request(app)
      .patch(`/api/applications/${existingUserApplicationId}/approve`)
      .set('Cookie', adminCookie);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EMAIL_ALREADY_REGISTERED');
    expect(
      await Organization.exists({ email: adminEmail }),
    ).toBeNull();
  });
});
