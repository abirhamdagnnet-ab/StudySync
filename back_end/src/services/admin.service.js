import bcrypt from "bcrypt";
import ApiError from "../utils/ApiError.js";
import * as userModel from "../models/user.model.js";
import * as adminDashboardModel from "../models/adminDashboard.model.js";
import pool from "../config/db.js";
import { createHash, randomBytes } from "node:crypto";
import env from "../config/env.js";
import { sendTeacherInvitation, sendStudentDecision } from "./email.service.js";

const createUser = async ({ email, password, role, full_name }) => {
  if (role === "teacher") return createTeacherInvitation({ email, fullName: full_name });
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    return await userModel.createManagedUser({
      email: email.trim().toLowerCase(),
      passwordHash,
      role,
    });
  } catch (error) {
    if (error.code === "23505") {
      throw new ApiError(409, "An account with this email already exists");
    }
    throw error;
  }
};

const createTeacherInvitation = async ({ email, fullName }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedName = fullName.trim();
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const client = await pool.connect();
  let user;
  const activationUrl = `${env.FRONTEND_URL.replace(/\/$/u, "")}/activate-teacher?token=${encodeURIComponent(token)}`;
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `INSERT INTO users (email, role, is_active, full_name, activation_token_hash, activation_expires_at)
       VALUES ($1, 'teacher', false, $2, $3, now() + interval '24 hours')
       RETURNING id, email, role, is_active, full_name, created_at, updated_at`,
      [normalizedEmail, normalizedName, tokenHash],
    );
    user = rows[0];
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23505") throw new ApiError(409, "An account with this email already exists");
    throw error;
  } finally {
    client.release();
  }

  try {
    await sendTeacherInvitation({ email: normalizedEmail, fullName: normalizedName, activationUrl });
    return user;
  } catch (error) {
    try {
      await pool.query("DELETE FROM users WHERE id = $1 AND activated_at IS NULL", [user.id]);
    } catch (cleanupError) {
      console.error("Could not remove teacher account after invitation failure", cleanupError);
    }
    throw error;
  }
};

const listUsers = (options) => userModel.listUsers(options);
const getDashboardStats = () => adminDashboardModel.getStats();

const updateStatus = async (id, isActive) => {
  const user = await userModel.setActiveStatus(id, isActive);
  if (!user) throw new ApiError(404, "User not found or student registration requires approval");
  return user;
};

const listPendingStudents = async () => {
  const { rows } = await pool.query(
    `SELECT id, email, full_name, created_at, email_verified_at FROM users
     WHERE role = 'student' AND account_status = 'PENDING_APPROVAL' ORDER BY created_at ASC`,
  );
  return rows;
};

const decideStudent = async (id, approved) => {
  const status = approved ? "ACTIVE" : "REJECTED";
  const { rows } = await pool.query(
    `UPDATE users SET account_status = $2, is_active = $3, updated_at = now()
     WHERE id = $1 AND role = 'student' AND account_status = 'PENDING_APPROVAL'
     RETURNING id, email, full_name, account_status, is_active`, [id, status, approved],
  );
  const user = rows[0];
  if (!user) throw new ApiError(404, "Pending student registration not found");
  await sendStudentDecision({ email: user.email, fullName: user.full_name, approved });
  return user;
};

const listSchoolCodes = async () => (await pool.query(
  "SELECT id, school_name, code, is_active, created_at FROM school_codes ORDER BY school_name",
)).rows;

const createSchoolCode = async ({ school_name, code }) => {
  try {
    const { rows } = await pool.query(
      `INSERT INTO school_codes (school_name, code) VALUES ($1, $2)
       RETURNING id, school_name, code, is_active, created_at`,
      [school_name.trim(), code.trim().toUpperCase()],
    );
    return rows[0];
  } catch (error) {
    if (error.code === "23505") throw new ApiError(409, "That school code already exists");
    throw error;
  }
};

const setSchoolCodeStatus = async (id, isActive) => {
  const { rows } = await pool.query(
    "UPDATE school_codes SET is_active = $2 WHERE id = $1 RETURNING id, school_name, code, is_active, created_at",
    [id, isActive],
  );
  if (!rows[0]) throw new ApiError(404, "School code not found");
  return rows[0];
};

export { createUser, listUsers, updateStatus, getDashboardStats, listPendingStudents, decideStudent, listSchoolCodes, createSchoolCode, setSchoolCodeStatus };
