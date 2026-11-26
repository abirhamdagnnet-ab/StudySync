import { createHash } from "node:crypto";
import bcrypt from "bcrypt";
import ApiError from "../utils/ApiError.js";
import pool from "../config/db.js";

const hashToken = (token) => createHash("sha256").update(token).digest("hex");
const invalidLink = () => new ApiError(400, "This activation link is invalid, expired, or already used. Request a new invitation from your administrator.");

const getInvitation = async (token) => {
  const { rows } = await pool.query(
    `SELECT full_name FROM users
     WHERE role = 'teacher' AND activated_at IS NULL
       AND activation_token_hash = $1 AND activation_expires_at > now()`,
    [hashToken(token)],
  );
  if (!rows[0]) throw invalidLink();
  return { full_name: rows[0].full_name };
};

const activateTeacher = async ({ token, password }) => {
  const passwordHash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    `UPDATE users SET password_hash = $2, is_active = true, activated_at = now(),
       activation_token_hash = NULL, activation_expires_at = NULL, updated_at = now()
     WHERE role = 'teacher' AND activated_at IS NULL
       AND activation_token_hash = $1 AND activation_expires_at > now()
     RETURNING id`,
    [hashToken(token), passwordHash],
  );
  if (!rows[0]) throw invalidLink();
  return { message: "Your StudySync teacher account is active. You can now sign in." };
};

export { getInvitation, activateTeacher };
