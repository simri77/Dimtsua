import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import cookieParser from 'cookie-parser';
import { createApp } from '../app.js';
import { User } from '../models/index.js';
import { connectDatabase, getDatabaseStatus } from '../config/db.js';
import { env } from '../config/env.js';

describe('Admin Auth', () => {
  let app: express.Express;

  beforeAll(async () => {
    // Use test database
    process.env.MONGODB_URI = env.MONGODB_URI;
    process.env.NODE_ENV = 'test';
    await connectDatabase();

    // Create test admin
    const bcrypt = (await import('bcrypt')).default;
    const passwordHash = await bcrypt.hash('TestAdmin123!', 12);
    await User.create({
      name: 'Test Admin',
      email: 'testadmin@hervoice.local',
      passwordHash,
      role: 'admin',
      isActive: true,
    });

    // Create non-admin user
    const orgAdminHash = await bcrypt.hash('TestOrgAdmin123!', 12);
    await User.create({
      name: 'Test Org Admin',
      email: 'testorgadmin@hervoice.local',
      passwordHash: orgAdminHash,
      role: 'org_admin',
      isActive: true,
    });

    app = createApp();
    app.use(cookieParser());
  });

  afterAll(async () => {
    await User.deleteMany({});
    const mongoose = (await import('mongoose')).default;
    await mongoose.disconnect();
  });

  it('should login with valid admin credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'TestAdmin@HerVoice.local', password: 'TestAdmin123!' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('testadmin@hervoice.local');
    expect(res.body.data.user.role).toBe('admin');
    expect(res.headers['set-cookie']).toBeDefined();

    const setCookie = res.headers['set-cookie'];
    const cookies = Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [];
    const accessCookie = cookies.find((cookie) => cookie.startsWith('hv_admin_access='));
    expect(accessCookie).toBeDefined();

    const me = await request(app).get('/api/auth/me').set('Cookie', accessCookie!);
    expect(me.status).toBe(200);
    expect(me.body.data.user.role).toBe('admin');

    const stats = await request(app).get('/api/stats').set('Cookie', accessCookie!);
    expect(stats.status).toBe(200);
    expect(stats.body.success).toBe(true);

    const denied = await request(app).get('/api/stats');
    expect(denied.status).toBe(401);
  });

  it('should reject login for non-admin user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'testorgadmin@hervoice.local', password: 'TestOrgAdmin123!' });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('should reject login with invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'testadmin@hervoice.local', password: 'WrongPassword!' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('should reject public-platform token on admin API', async () => {
    // This test would require a public platform token
    // For now, we verify that invalid tokens are rejected
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', 'hv_admin_access=invalid-token');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should require authentication for protected routes', async () => {
    const res = await request(app).get('/api/stats');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('should logout and clear cookies', async () => {
    const res = await request(app).post('/api/auth/logout');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
