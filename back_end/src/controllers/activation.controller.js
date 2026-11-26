import * as activationService from "../services/activation.service.js";
import asyncHandler from "../utils/asyncHandler.js";

const getInvitation = asyncHandler(async (request, response) => {
  const invitation = await activationService.getInvitation(request.body.token);
  response.status(200).json({ success: true, data: { invitation } });
});

const activateTeacher = asyncHandler(async (request, response) => {
  const result = await activationService.activateTeacher(request.body);
  response.status(200).json({ success: true, data: result });
});

export { getInvitation, activateTeacher };
