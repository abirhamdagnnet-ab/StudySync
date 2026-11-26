import dotenv from "dotenv";
import Joi from "joi";

dotenv.config();

const schema = Joi.object({
  NODE_ENV: Joi.string().valid("development", "test", "production").default("development"),
  PORT: Joi.number().port().default(3000),
  DB_POOL_MAX: Joi.number().integer().min(1).max(50).default(10),
  DB_POOL_IDLE_TIMEOUT_MS: Joi.number().integer().min(1000).default(30000),
  DB_POOL_CONNECTION_TIMEOUT_MS: Joi.number().integer().min(500).default(5000),
  DATABASE_URL: Joi.string().uri({ scheme: ["postgres", "postgresql"] }).required(),
  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_IN: Joi.string().default("1h"),
  CORS_ORIGIN: Joi.string()
    .uri({ scheme: ["http", "https"] })
    .custom((origin, helpers) => {
      if (new URL(origin).origin !== origin) {
        return helpers.error("string.uri");
      }
      return origin;
    })
    .default("http://localhost:5173"),
  CORS_ORIGINS: Joi.string()
    .custom((origins, helpers) => {
      const parsedOrigins = [...new Set(origins.split(",").map((origin) => origin.trim()))];
      const valid = parsedOrigins.every((origin) => {
        try {
          const url = new URL(origin);
          return ["http:", "https:"].includes(url.protocol) && url.origin === origin;
        } catch {
          return false;
        }
      });
      return valid ? parsedOrigins : helpers.error("string.uri");
    })
    .optional(),
  INITIAL_ADMIN_EMAIL: Joi.string().trim().lowercase().email().optional(),
  INITIAL_ADMIN_PASSWORD: Joi.string().min(8).optional(),
  GEMINI_API_KEY: Joi.string().min(1).optional(),
  GEMINI_MODEL: Joi.string().default("gemini-2.5-flash"),
  AI_TIMEOUT_MS: Joi.number().integer().min(1000).max(120000).default(30000),
  SMTP_HOST: Joi.string().trim().min(1).optional(),
  SMTP_PORT: Joi.number().port().optional(),
  SMTP_USER: Joi.string().trim().min(1).optional(),
  SMTP_PASS: Joi.string().min(1).optional(),
  SMTP_FROM: Joi.string().trim().email().optional(),
  FRONTEND_URL: Joi.string().uri({ scheme: ["http", "https"] }).default("http://localhost:5173"),
})
  .unknown(true)
  .with("INITIAL_ADMIN_EMAIL", "INITIAL_ADMIN_PASSWORD")
  .with("INITIAL_ADMIN_PASSWORD", "INITIAL_ADMIN_EMAIL");

const { error, value } = schema.validate(process.env, { abortEarly: false });

if (error) {
  throw new Error(`Invalid environment configuration: ${error.details.map((detail) => detail.message).join("; ")}`);
}

export default Object.freeze(value);
