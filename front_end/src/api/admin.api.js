import api from "./axios.js";

const getDashboardStats = async () => (await api.get("/admin/dashboard/stats")).data.data.stats;
const listUsers = async (params) => (await api.get("/admin/users", { params })).data.data;
const createUser = async (data) => (await api.post("/admin/users", data, { suppressErrorToast: true })).data.data.user;
const updateUserStatus = async (id, is_active) => (await api.patch(`/admin/users/${id}/status`, { is_active }, { suppressErrorToast: true })).data.data.user;
const listPendingStudents = async () => (await api.get("/admin/students/pending")).data.data.students;
const decideStudent = async (id, approved) => (await api.patch(`/admin/students/${id}/decision`, { approved }, { suppressErrorToast: true })).data.data.user;
const listSchoolCodes = async () => (await api.get("/admin/schools")).data.data.schools;
const createSchoolCode = async (data) => (await api.post("/admin/schools", data, { suppressErrorToast: true })).data.data.school;
const updateSchoolCode = async (id, is_active) => (await api.patch(`/admin/schools/${id}/status`, { is_active }, { suppressErrorToast: true })).data.data.school;

export { getDashboardStats, listUsers, createUser, updateUserStatus, listPendingStudents, decideStudent, listSchoolCodes, createSchoolCode, updateSchoolCode };
