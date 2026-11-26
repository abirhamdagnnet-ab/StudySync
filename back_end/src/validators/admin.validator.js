import Joi from "joi";
import validate from "../middleware/validate.js";

const createUserSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().valid("teacher", "admin").required(),
}).required();

const updateStatusSchema = Joi.object({
  is_active: Joi.boolean().required(),
}).required();

const listUsersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().trim().max(100).allow("").default(""),
  role: Joi.string().valid("all", "student", "teacher", "admin").default("all"),
}).required();

const userIdParamsSchema = Joi.object({
  id: Joi.string().pattern(/^[1-9]\d*$/).required(),
}).required();

const validateCreateUser = validate(createUserSchema);
const validateListUsersQuery = validate(listUsersQuerySchema, "query");
const validateUpdateStatus = validate(updateStatusSchema);
const validateUserId = validate(userIdParamsSchema, "params");

export { validateCreateUser, validateListUsersQuery, validateUpdateStatus, validateUserId };
