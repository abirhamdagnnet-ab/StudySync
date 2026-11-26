import * as adminService from "../services/admin.service.js";
import asyncHandler from "../utils/asyncHandler.js";

const createUser = asyncHandler(async (request, response) => {
  const user = await adminService.createUser(request.body);
  response.status(201).json({ success: true, data: { user } });
});

const listUsers = asyncHandler(async (request, response) => {
  const result = await adminService.listUsers(request.query);
  response.status(200).json({ success: true, data: result });
});

const getDashboardStats = asyncHandler(async (_request, response) => {
  const stats = await adminService.getDashboardStats();
  response.status(200).json({ success: true, data: { stats } });
});

const updateStatus = asyncHandler(async (request, response) => {
  const user = await adminService.updateStatus(request.params.id, request.body.is_active);
  response.status(200).json({ success: true, data: { user } });
});

const listPendingStudents = asyncHandler(async (_request, response) => {
  response.status(200).json({ success: true, data: { students: await adminService.listPendingStudents() } });
});
const decideStudent = asyncHandler(async (request, response) => {
  const user = await adminService.decideStudent(request.params.id, request.body.approved);
  response.status(200).json({ success: true, data: { user } });
});
const listSchoolCodes = asyncHandler(async (_request, response) => {
  response.status(200).json({ success: true, data: { schools: await adminService.listSchoolCodes() } });
});
const createSchoolCode = asyncHandler(async (request, response) => {
  const school = await adminService.createSchoolCode(request.body);
  response.status(201).json({ success: true, data: { school } });
});
const updateSchoolCode = asyncHandler(async (request, response) => {
  const school = await adminService.setSchoolCodeStatus(request.params.id, request.body.is_active);
  response.status(200).json({ success: true, data: { school } });
});

export { createUser, listUsers, updateStatus, getDashboardStats, listPendingStudents, decideStudent, listSchoolCodes, createSchoolCode, updateSchoolCode };
