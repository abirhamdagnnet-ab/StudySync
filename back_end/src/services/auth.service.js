import bcrypt from "bcrypt";
import ApiError from "../utils/ApiError.js";
import env from "../config/env.js";
import { sign } from "../utils/jwt.js";
import * as userModel from "../models/user.model.js";
import pool from "../config/db.js";
import { createHash, randomBytes } from "node:crypto";
import { sendStudentVerification } from "./email.service.js";

const invalidCredentialsMessage = "Invalid email or password";
const saltRounds = 12;

const createAuthResponse = (user) => ({
  user,
  token: sign({ sub: String(user.id) }, { expiresIn: env.JWT_EXPIRES_IN }),
  expiresIn: env.JWT_EXPIRES_IN,
});

const register = async ({ email, password, full_name }) => {
  const passwordHash = await bcrypt.hash(password, saltRounds);
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const normalizedEmail = email.trim().toLowerCase();
  const client = await pool.connect();
  let user;

  try {
    await client.query("BEGIN");
    const inserted = await client.query(
      `INSERT INTO users (email, password_hash, role, full_name, is_active, account_status, email_verification_token_hash, email_verification_expires_at)
       VALUES ($1, $2, 'student', $3, false, 'PENDING_EMAIL', $4, now() + interval '24 hours')
       RETURNING id, email, role, full_name, account_status`,
      [normalizedEmail, passwordHash, full_name.trim(), tokenHash],
    );
    user = inserted.rows[0];
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23505") {
      throw new ApiError(409, "An account with this email already exists");
    }
    throw error;
  } finally {
    client.release();
  }

  const verificationUrl = `${env.FRONTEND_URL.replace(/\/$/u, "")}/verify-email?token=${encodeURIComponent(token)}`;
  try {
    await sendStudentVerification({ email: normalizedEmail, fullName: full_name.trim(), verificationUrl });
  } catch (error) {
    await pool.query("DELETE FROM users WHERE id = $1 AND account_status = 'PENDING_EMAIL'", [user.id]);
    throw error;
  }
  return { message: "Registration received. Check your email to verify your account." };
};

const login = async ({ email, password }) => {
  const user = await userModel.findByEmail(email.trim().toLowerCase());
  const passwordMatches = user?.password_hash
    ? await bcrypt.compare(password, user.password_hash)
    : false;

  if (!user || !passwordMatches) {
    throw new ApiError(401, invalidCredentialsMessage);
  }
  const accountStatus = user.account_status ?? "ACTIVE";
  if (accountStatus !== "ACTIVE" || !user.is_active) {
    const messages = {
      PENDING_EMAIL: "Verify your email before signing in.",
      PENDING_APPROVAL: "Your email is verified. Your account is awaiting school approval.",
      REJECTED: "This registration was not approved. Contact your school administrator.",
      SUSPENDED: "This account is temporarily suspended.",
    };
    throw new ApiError(403, messages[accountStatus] ?? "This account is not active.");
  }

  const { password_hash: _passwordHash, ...publicUser } = user;
  return createAuthResponse(publicUser);
};

const verifyStudentEmail = async (token) => {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const { rows } = await pool.query(
    `UPDATE users SET email_verified_at = now(), account_status = 'PENDING_APPROVAL',
       email_verification_token_hash = NULL, email_verification_expires_at = NULL, updated_at = now()
     WHERE email_verification_token_hash = $1 AND email_verification_expires_at > now()
       AND account_status = 'PENDING_EMAIL'
     RETURNING id`, [tokenHash],
  );
  if (!rows[0]) throw new ApiError(400, "This verification link is invalid, expired, or already used");
  return { message: "Email verified. Your registration is now awaiting admin approval." };
};

const changePassword = async (userId, { current_password, new_password }) => {
  const user = await userModel.findByIdWithPassword(userId);
  if (!user) throw new ApiError(404, "Account not found");
  const matches = await bcrypt.compare(current_password, user.password_hash);
  if (!matches) throw new ApiError(400, "Current password is incorrect");
  if (current_password === new_password) throw new ApiError(400, "New password must be different from the current password");
  const passwordHash = await bcrypt.hash(new_password, saltRounds);
  await userModel.updatePasswordHash(userId, passwordHash);
  return { message: "Password updated successfully" };
};

export { register, login, verifyStudentEmail, changePassword };
