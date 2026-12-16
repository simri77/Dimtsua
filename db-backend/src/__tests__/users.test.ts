import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";
import { createApp } from "../app.js";
import { User } from "../models/index.js";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";

describe("Users", () => {
  let app: express.Express;
  let adminToken: string;
  let userId: string;

  beforeAll(async () => {
    process.env.MONGODB_URI = env.MONGODB_URI;
    process.env.NODE_ENV = "test";
    await connectDatabase();

    const bcrypt = (await import("bcrypt")).default;
    const passwordHash = await bcrypt.hash("TestAdmin123!", 12);
    const admin = await User.create({
      name: "Test Admin",
      email: "testadmin@hervoice.local",
      passwordHash,
      role: "admin",
      isActive: true,
    });

    const orgAdminHash = await bcrypt.hash("TestOrgAdmin123!", 12);
    const orgAdmin = await User.create({
      name: "Test Org Admin",
      email: "testorgadmin@hervoice.local",
      passwordHash: orgAdminHash,
      role: "org_admin",
      isActive: true,
    });
    userId = orgAdmin._id.toString();

    app = createApp();
    app.use(cookieParser());

    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "testadmin@hervoice.local", password: "TestAdmin123!" });

    const header = loginRes.headers["set-cookie"];
    const cookies = Array.isArray(header) ? header : header ? [header] : [];
    if (cookies) {
      adminToken = cookies.find((c) => c.startsWith("hv_admin_access=")) || "";
    }
  });

  afterAll(async () => {
    await User.deleteMany({});
    const mongoose = (await import("mongoose")).default;
    await mongoose.disconnect();
  });

  it("should list users (excluding admins)", async () => {
    const res = await request(app).get("/api/users").set("Cookie", adminToken);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.users)).toBe(true);
    // Admin should not be in the list
    const adminInList = res.body.data.users.find((u: any) => u.role === "admin");
    expect(adminInList).toBeUndefined();
  });

  it("should not allow admin to deactivate themselves", async () => {
    const admin = await User.findOne({ email: "testadmin@hervoice.local" });
    const adminId = admin!._id.toString();

    const res = await request(app)
      .patch(`/api/users/${adminId}/deactivate`)
      .set("Cookie", adminToken);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("CANNOT_MODIFY_SELF");
  });

  it("should deactivate another user", async () => {
    const res = await request(app)
      .patch(`/api/users/${userId}/deactivate`)
      .set("Cookie", adminToken);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.isActive).toBe(false);
  });

  it("should activate a user", async () => {
    const res = await request(app).patch(`/api/users/${userId}/activate`).set("Cookie", adminToken);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.isActive).toBe(true);
  });

  it("should reset user password and set mustChangePassword", async () => {
    const res = await request(app)
      .post(`/api/users/${userId}/reset-password`)
      .set("Cookie", adminToken);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.temporaryPassword).toBeDefined();
    expect(res.body.data.mustChangePassword).toBe(true);
  });
});
