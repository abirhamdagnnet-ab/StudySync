import { afterEach, afterAll, describe, expect, it, jest } from "@jest/globals";
import bcrypt from "bcrypt";
import request from "supertest";
import pool from "../src/config/db.js";

const sendStudentVerification = jest.fn().mockResolvedValue(undefined);
jest.unstable_mockModule("../src/services/email.service.js", () => ({
  sendTeacherInvitation: jest.fn(),
  sendStudentVerification,
  sendStudentDecision: jest.fn(),
}));
const { default: app } = await import("../src/app.js");

const user = {
  id: "17", email: "student@example.com", role: "student", is_active: true,
  full_name: "Student Name", account_status: "ACTIVE", email_verified_at: "2026-01-01T00:00:00.000Z",
  school_code_id: "4", created_at: "2026-01-01T00:00:00.000Z", updated_at: "2026-01-01T00:00:00.000Z",
};

const mockRegistration = ({ insertError } = {}) => {
  const client = {
    query: jest.fn(async (sql, values) => {
      if (sql.includes("INSERT INTO users")) {
        if (insertError) throw insertError;
        expect(await bcrypt.compare("correct horse", values[1])).toBe(true);
        return { rows: [{ id: "17", email: values[0], role: "student", full_name: values[2], account_status: "PENDING_EMAIL" }] };
      }
      return { rows: [] };
    }),
    release: jest.fn(),
  };
  jest.spyOn(pool, "connect").mockResolvedValue(client);
  return client;
};

afterEach(() => { jest.restoreAllMocks(); sendStudentVerification.mockClear(); });
afterAll(async () => { await pool.end(); });

describe("authentication routes", () => {
  it("creates a pending student, hashes the password, and emails a one-time verification link", async () => {
    const client = mockRegistration();
    const response = await request(app).post("/api/auth/register").send({
      email: "STUDENT@Example.com", password: "correct horse", full_name: "Student Name", role: "admin",
    });
    expect(response.status).toBe(201);
    expect(response.body.data.message).toContain("Check your email");
    expect(response.body.data).not.toHaveProperty("token");
    expect(client.query).toHaveBeenCalledWith(expect.stringContaining("INSERT INTO users"), [
      "student@example.com", expect.any(String), "Student Name", expect.any(String),
    ]);
    expect(sendStudentVerification).toHaveBeenCalledWith(expect.objectContaining({
      email: "student@example.com", fullName: "Student Name", verificationUrl: expect.stringContaining("/verify-email?token="),
    }));
  });

  it("rejects invalid registration fields before touching the database", async () => {
    const connect = jest.spyOn(pool, "connect");
    const response = await request(app).post("/api/auth/register").send({ email: "student@example.com", password: "correct horse" });
    expect(response.status).toBe(400);
    expect(connect).not.toHaveBeenCalled();
  });

  it("rejects duplicate emails", async () => {
    mockRegistration({ insertError: { code: "23505" } });
    const response = await request(app).post("/api/auth/register").send({
      email: "student@example.com", password: "correct horse", full_name: "Student Name",
    });
    expect(response.status).toBe(409);
    expect(response.body.message).toContain("already exists");
    expect(sendStudentVerification).not.toHaveBeenCalled();
  });

  it("rejects an invalid or already-used email verification link", async () => {
    jest.spyOn(pool, "query").mockResolvedValue({ rows: [] });
    const response = await request(app).post("/api/auth/verify-email").send({ token: "a".repeat(43) });
    expect(response.status).toBe(400);
    expect(response.body.message).toContain("invalid, expired, or already used");
  });

  it("logs in active users and does not return password hashes", async () => {
    const passwordHash = await bcrypt.hash("correct horse", 4);
    jest.spyOn(pool, "query").mockResolvedValue({ rows: [{ ...user, password_hash: passwordHash }] });
    const response = await request(app).post("/api/auth/login").send({ email: user.email, password: "correct horse" });
    expect(response.status).toBe(200);
    expect(response.body.data.user).toEqual(user);
    expect(response.body.data.user).not.toHaveProperty("password_hash");
    expect(response.body.data.token).toEqual(expect.any(String));
  });

  it("blocks unverified students from signing in", async () => {
    const passwordHash = await bcrypt.hash("correct horse", 4);
    jest.spyOn(pool, "query").mockResolvedValue({ rows: [{ ...user, account_status: "PENDING_EMAIL", is_active: false, password_hash: passwordHash }] });
    const response = await request(app).post("/api/auth/login").send({ email: user.email, password: "correct horse" });
    expect(response.status).toBe(403);
    expect(response.body.message).toContain("Verify your email");
  });
});
