import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";
import { createApp } from "../app.js";
import { User, Organization } from "../models/index.js";
import { connectDatabase } from "../config/db.js";
import { env } from "../config/env.js";

describe("Organizations", () => {
  let app: express.Express;
  let adminToken: string;
  let orgId: string;

  beforeAll(async () => {
    process.env.MONGODB_URI = env.MONGODB_URI;
    process.env.NODE_ENV = "test";
    await connectDatabase();

    const bcrypt = (await import("bcrypt")).default;
    const passwordHash = await bcrypt.hash("TestAdmin123!", 12);
    await User.create({
      name: "Test Admin",
      email: "testadmin@hervoice.local",
      passwordHash,
      role: "admin",
      isActive: true,
    });

    const org = await Organization.create({
      name: "Test Organization",
      description: "Test description",
      services: ["counseling"],
      location: {
        region: "Test Region",
        city: "Test City",
        address: "Test Address",
        point: { type: "Point", coordinates: [0, 0] },
      },
      operatingHours: "Mon-Fri 9-5",
      contacts: { phone: "+251-11-111-1111" },
      verificationDocs: ["doc.pdf"],
      status: "pending",
    });
    orgId = org._id.toString();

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
    await Organization.deleteMany({});
    const mongoose = (await import("mongoose")).default;
    await mongoose.disconnect();
  });

  it("should list organizations", async () => {
    const res = await request(app).get("/api/organizations").set("Cookie", adminToken);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.organizations)).toBe(true);
  });

  it("should verify organization and set lastCheckedAt", async () => {
    const res = await request(app)
      .patch(`/api/organizations/${orgId}/verify`)
      .set("Cookie", adminToken)
      .send({
        orgAdminEmail: "orgadmin@test.local",
        orgAdminName: "Org Admin",
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("verified");

    const org = await Organization.findById(orgId);
    expect(org?.lastCheckedAt).toBeDefined();
  });

  it("should reject organization with reason", async () => {
    const org2 = await Organization.create({
      name: "Test Org 2",
      description: "Test",
      services: ["legal"],
      location: {
        region: "Test",
        city: "Test",
        address: "Test",
        point: { type: "Point", coordinates: [0, 0] },
      },
      operatingHours: "Mon-Fri 9-5",
      contacts: {},
      verificationDocs: [],
      status: "pending",
    });

    const res = await request(app)
      .patch(`/api/organizations/${org2._id.toString()}/reject`)
      .set("Cookie", adminToken)
      .send({ reason: "Invalid documentation" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("rejected");

    await Organization.deleteOne({ _id: org2._id });
  });

  it("should require reason for rejection", async () => {
    const res = await request(app)
      .patch(`/api/organizations/${orgId}/reject`)
      .set("Cookie", adminToken)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
