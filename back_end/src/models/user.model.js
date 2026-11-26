import pool from "../config/db.js";

const publicColumns = "id, email, role, is_active, full_name, account_status, email_verified_at, created_at, updated_at";

const findByEmail = async (email) => {
  const { rows } = await pool.query(
    `SELECT ${publicColumns}, password_hash FROM users WHERE email = $1`,
    [email.trim().toLowerCase()],
  );
  return rows[0] ?? null;
};

const findById = async (id) => {
  const { rows } = await pool.query(
    `SELECT ${publicColumns} FROM users WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
};

const findByIdWithPassword = async (id) => {
  const { rows } = await pool.query("SELECT id, password_hash FROM users WHERE id = $1", [id]);
  return rows[0] ?? null;
};

const updatePasswordHash = async (id, passwordHash) => {
  await pool.query("UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1", [id, passwordHash]);
};

const createManagedUser = async ({ email, passwordHash, role }) => {
  const { rows } = await pool.query(
    `INSERT INTO users (email, password_hash, role)
     VALUES ($1, $2, $3)
     RETURNING ${publicColumns}`,
    [email.trim().toLowerCase(), passwordHash, role],
  );
  return rows[0];
};

const listUsers = async ({ page, limit, search, role }) => {
  const filters = [];
  const values = [];

  if (role !== "all") {
    values.push(role);
    filters.push(`role = $${values.length}`);
  }
  if (search) {
    values.push(`%${search}%`);
    filters.push(`(email ILIKE $${values.length} OR role ILIKE $${values.length} OR coalesce(full_name, '') ILIKE $${values.length})`);
  }

  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const limitPosition = values.length + 1;
  const offsetPosition = values.length + 2;
  const offset = (page - 1) * limit;
  const [usersResult, countResult] = await Promise.all([
    pool.query(
      `SELECT ${publicColumns} FROM users ${whereClause}
       ORDER BY id LIMIT $${limitPosition} OFFSET $${offsetPosition}`,
      [...values, limit, offset],
    ),
    pool.query(`SELECT count(*)::integer AS total FROM users ${whereClause}`, values),
  ]);

  const total = countResult.rows[0].total;
  return {
    users: usersResult.rows,
    pagination: {
      page,
      limit,
      total,
      total_pages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

const setActiveStatus = async (id, isActive) => {
  const { rows } = await pool.query(
    `UPDATE users SET is_active = $2,
       account_status = CASE WHEN role = 'student' THEN CASE WHEN $2 THEN 'ACTIVE' ELSE 'SUSPENDED' END ELSE account_status END,
       updated_at = now()
     WHERE id = $1 AND (role <> 'student' OR account_status IN ('ACTIVE', 'SUSPENDED'))
     RETURNING ${publicColumns}`,
    [id, isActive],
  );
  return rows[0] ?? null;
};

export { findByEmail, findById, findByIdWithPassword, updatePasswordHash, createManagedUser, listUsers, setActiveStatus };
