import express from "express";
import { rateLimit } from "express-rate-limit";
import * as authController from "../controllers/auth.controller.js";
import authenticate from "../middleware/authenticate.js";
import { validateActivation, validateActivationToken, validateCredentials, validateRegistration, validateChangePassword } from "../validators/auth.validator.js";
import * as activationController from "../controllers/activation.controller.js";

const router = express.Router();

const createAuthLimiter = () => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_request, response) => {
    response.status(429).json({
      success: false,
      message: "Too many authentication attempts. Please try again later.",
    });
  },
});

router.post("/register", createAuthLimiter(), validateRegistration, authController.register);
router.post("/verify-email", createAuthLimiter(), validateActivationToken, authController.verifyStudentEmail);
router.post("/login", createAuthLimiter(), validateCredentials, authController.login);
router.post("/teacher-activation/validate", createAuthLimiter(), validateActivationToken, activationController.getInvitation);
router.post("/teacher-activation", createAuthLimiter(), validateActivation, activationController.activateTeacher);
router.get("/me", authenticate, authController.me);
router.patch("/password", authenticate, validateChangePassword, authController.changePassword);

export default router;
