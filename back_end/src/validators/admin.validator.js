import Joi from "joi";
import validate from "../middleware/validate.js";

const createUserSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  full_name: Joi.string().trim().min(2).max(120),
  password: Joi.string().min(8),
  role: Joi.string().valid("teacher", "admin").required(),
}).when(Joi.object({ role: Joi.valid("teacher") }).unknown(), {
  then: Joi.object({ full_name: Joi.string().trim().min(2).max(120).required() }).unknown(false),
  otherwise: Joi.object({ password: Joi.string().min(8).required() }).unknown(false),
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
const decisionSchema = Joi.object({ approved: Joi.boolean().required() }).required();
const schoolCodeSchema = Joi.object({
  school_name: Joi.string().trim().min(2).max(160).required(),
  code: Joi.string().trim().alphanum().min(4).max(64).required(),
}).required();

const validateCreateUser = validate(createUserSchema);
const validateListUsersQuery = validate(listUsersQuerySchema, "query");
const validateUpdateStatus = validate(updateStatusSchema);
const validateUserId = validate(userIdParamsSchema, "params");
const validateDecision = validate(decisionSchema);
const validateSchoolCode = validate(schoolCodeSchema);
const validateSchoolCodeStatus = validate(updateStatusSchema);

export { validateCreateUser, validateListUsersQuery, validateUpdateStatus, validateUserId, validateDecision, validateSchoolCode, validateSchoolCodeStatus };
