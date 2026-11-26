import express from "express";
import * as adminController from "../controllers/admin.controller.js";
import authenticate from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";
import {
  validateCreateUser,
  validateListUsersQuery,
  validateUpdateStatus,
  validateUserId,
  validateDecision,
  validateSchoolCode,
  validateSchoolCodeStatus,
} from "../validators/admin.validator.js";

const router = express.Router();

router.use(authenticate, authorize("admin"));
router.get("/dashboard/stats", adminController.getDashboardStats);
router.get("/students/pending", adminController.listPendingStudents);
router.patch("/students/:id/decision", validateUserId, validateDecision, adminController.decideStudent);
router.get("/schools", adminController.listSchoolCodes);
router.post("/schools", validateSchoolCode, adminController.createSchoolCode);
router.patch("/schools/:id/status", validateUserId, validateSchoolCodeStatus, adminController.updateSchoolCode);
router.post("/users", validateCreateUser, adminController.createUser);
router.get("/users", validateListUsersQuery, adminController.listUsers);
router.patch("/users/:id/status", validateUserId, validateUpdateStatus, adminController.updateStatus);

export default router;
