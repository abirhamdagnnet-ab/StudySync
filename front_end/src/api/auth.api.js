import api from "./axios.js";

const register = async (credentials) => {
  const response = await api.post("/auth/register", credentials, { suppressErrorToast: true });
  return response.data.data;
};

const login = async (credentials) => {
  const response = await api.post("/auth/login", credentials, { suppressErrorToast: true });
  return response.data.data;
};

const me = async () => {
  const response = await api.get("/auth/me");
  return response.data.data.user;
};
const changePassword = async (payload) => (await api.patch("/auth/password", payload, { suppressErrorToast: true })).data.data;

const getTeacherInvitation = async (token) => (await api.post("/auth/teacher-activation/validate", { token }, { suppressErrorToast: true })).data.data.invitation;
const activateTeacher = async (payload) => (await api.post("/auth/teacher-activation", payload, { suppressErrorToast: true })).data.data;

export { register, login, me, changePassword, getTeacherInvitation, activateTeacher };
