import { useState } from "react";
import { Eye, EyeOff, KeyRound, Mail, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Input } from "../../components/ui/index.js";
import AuthSplitLayout from "../../layouts/AuthSplitLayout.jsx";
import useAuth from "../../hooks/useAuth.js";
import { notifyPromise } from "../../utils/toast.js";
import authErrorMessage from "../../utils/authErrorMessage.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ full_name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (credentials.full_name.trim().length < 2) nextErrors.full_name = "Enter your full name.";
    if (!emailPattern.test(credentials.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (credentials.password.length < 8) nextErrors.password = "Password must be at least 8 characters.";
    if (credentials.confirmPassword !== credentials.password) nextErrors.confirmPassword = "Passwords do not match.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await notifyPromise(register({ full_name: credentials.full_name.trim(), email: credentials.email.trim(), password: credentials.password }), {
        loading: "Creating your account...",
        success: "Account created. Check your email to verify it.",
        error: (error) => authErrorMessage(error, "create your account"),
      });
      navigate("/login", { replace: true, state: { notice: "Check your inbox for a secure verification link. It expires in 24 hours." } });
    } catch {
      // notifyPromise displays the backend error.
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout mode="register" eyebrow="Start preparing" title="Create your account" description="Join StudySync and build a study routine that works for you.">
      <form className="space-y-4" onSubmit={submit} noValidate>
        <Input label="Full name" type="text" autoComplete="name" placeholder="Your full name" icon={<UserRound size={17} />} value={credentials.full_name} error={errors.full_name} onChange={(event) => { setCredentials({ ...credentials, full_name: event.target.value }); setErrors({ ...errors, full_name: undefined }); }} />
        <Input label="Email address" type="email" autoComplete="email" placeholder="you@example.com" icon={<Mail size={17} />} value={credentials.email} error={errors.email} onChange={(event) => { setCredentials({ ...credentials, email: event.target.value }); setErrors({ ...errors, email: undefined }); }} />
        <div className="relative">
          <Input label="Password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" icon={<KeyRound size={17} />} inputClassName="pr-12" value={credentials.password} error={errors.password} onChange={(event) => { setCredentials({ ...credentials, password: event.target.value }); setErrors({ ...errors, password: undefined }); }} />
          <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-[38px] rounded-lg p-1 text-slate-400 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
        </div>
        <div className="relative">
          <Input label="Confirm password" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" placeholder="Enter your password again" icon={<KeyRound size={17} />} inputClassName="pr-12" value={credentials.confirmPassword} error={errors.confirmPassword} onChange={(event) => { setCredentials({ ...credentials, confirmPassword: event.target.value }); setErrors({ ...errors, confirmPassword: undefined }); }} />
          <button type="button" onClick={() => setShowConfirmPassword((value) => !value)} className="absolute right-3 top-[38px] rounded-lg p-1 text-slate-400 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500" aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"}>{showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
        </div>
        <p className="text-xs leading-5 text-slate-500">Registration creates a student account.</p>
        <Button type="submit" loading={submitting} className="w-full" disabled={submitting}>Create account</Button>
        <p className="text-center text-sm text-slate-500">Already registered? <Link to="/login" className="font-semibold text-indigo-700 hover:text-indigo-900">Sign in</Link></p>
      </form>
    </AuthSplitLayout>
  );
}

export default Register;
