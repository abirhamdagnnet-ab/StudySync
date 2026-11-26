import ApiError from "../utils/ApiError.js";
import env from "../config/env.js";
import { emailTransport, isEmailConfigured } from "../config/email.js";

const sendTeacherInvitation = async ({ email, fullName, activationUrl }) => {
  if (!isEmailConfigured()) {
    throw new ApiError(503, "Teacher invitation email is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM.");
  }

  try {
    await emailTransport.sendMail({
      from: `StudySync <${env.SMTP_FROM}>`,
      to: email,
      subject: "Welcome to StudySync — activate your teacher account",
      text: `Welcome to StudySync, ${fullName}!\n\nYour teacher account is ready. Create your own password using this secure, single-use link (valid for 24 hours):\n${activationUrl}\n\nIf you were not expecting this invitation, you can ignore this email.`,
      html: `<p>Welcome to StudySync, ${escapeHtml(fullName)}!</p><p>Your teacher account is ready. Use the secure, single-use link below within 24 hours to create your password:</p><p><a href="${escapeHtml(activationUrl)}">Create your StudySync password</a></p><p>If you were not expecting this invitation, you can ignore this email.</p>`,
    });
  } catch (error) {
    console.error("Teacher invitation email delivery failed", error.code || error.name);
    throw new ApiError(502, "Could not send the teacher invitation email. Check the SMTP settings and try again.");
  }
};

const sendStudentVerification = async ({ email, fullName, verificationUrl }) => {
  if (!isEmailConfigured()) throw new ApiError(503, "Email verification is unavailable. Contact the school administrator.");
  try {
    await emailTransport.sendMail({
      from: `StudySync <${env.SMTP_FROM}>`, to: email,
      subject: "Verify your StudySync email",
      text: `Hello ${fullName},\n\nVerify your email within 24 hours to continue registration:\n${verificationUrl}\n\nIf you did not create this account, ignore this email.`,
      html: `<p>Hello ${escapeHtml(fullName)},</p><p>Verify your email within 24 hours to continue registration:</p><p><a href="${escapeHtml(verificationUrl)}">Verify email address</a></p><p>If you did not create this account, ignore this email.</p>`,
    });
  } catch (error) {
    console.error("Student verification email delivery failed", error.code || error.name);
    throw new ApiError(502, "Could not send the verification email. Check the SMTP settings and try again.");
  }
};

const sendStudentDecision = async ({ email, fullName, approved }) => {
  if (!isEmailConfigured()) return;
  try {
    await emailTransport.sendMail({
      from: `StudySync <${env.SMTP_FROM}>`, to: email,
      subject: approved ? "Your StudySync account is approved" : "Update on your StudySync registration",
      text: approved
        ? `Hello ${fullName}, your StudySync account has been approved. You can now sign in and start learning.`
        : `Hello ${fullName}, your StudySync registration was not approved. Please contact your school administrator for more information.`,
    });
  } catch (error) {
    console.error("Student decision email delivery failed", error.code || error.name);
  }
};

const escapeHtml = (value) => value.replace(/[&<>"']/gu, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);

export { sendTeacherInvitation, sendStudentVerification, sendStudentDecision };
