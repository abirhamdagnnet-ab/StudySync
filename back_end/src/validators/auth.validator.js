import Joi from "joi";
import validate from "../middleware/validate.js";

const credentialsSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().min(8).required(),
}).required();

const validateCredentials = validate(credentialsSchema);
const registrationSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().min(8).max(128).required(),
  full_name: Joi.string().trim().min(2).max(120).required(),
}).required();
const validateRegistration = validate(registrationSchema);
const changePasswordSchema = Joi.object({
  current_password: Joi.string().min(8).max(128).required(),
  new_password: Joi.string().min(8).max(128).required(),
}).required();
const validateChangePassword = validate(changePasswordSchema);

const activationToken = Joi.string().length(43).pattern(/^[A-Za-z0-9_-]+$/u).required();
const activationSchema = Joi.object({
  token: activationToken,
  password: Joi.string().min(8).max(128).required(),
}).required();
const validateActivation = validate(activationSchema);
const validateActivationToken = validate(Joi.object({ token: activationToken }).required());

export { validateCredentials, validateRegistration, validateChangePassword, validateActivation, validateActivationToken };
