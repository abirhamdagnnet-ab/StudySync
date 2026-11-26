import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button, Input } from "../../components/ui/index.js";
import AuthSplitLayout from "../../layouts/AuthSplitLayout.jsx";
import { activateTeacher, getTeacherInvitation } from "../../api/auth.api.js";
import { notifyPromise } from "../../utils/toast.js";

function ActivateTeacher() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [invitation, setInvitation] = useState(null);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    let active = true;
    window.history.replaceState(window.history.state, "", window.location.pathname);
    if (!token) { setError("This activation link is invalid or incomplete."); return undefined; }
    getTeacherInvitation(token)
      .then((result) => { if (active) setInvitation(result); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || "This activation link is invalid or has expired."); });
    return () => { active = false; };
  }, [token]);

  const submit = async (event) => {
    event.preventDefault();
    if (password.length < 8 || password.length > 128) { setError("Choose a password between 8 and 128 characters."); return; }
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }
    setSubmitting(true);
    setError("");
    try {
      await notifyPromise(activateTeacher({ token, password }), {
        loading: "Activating your account...",
        success: "Your account is active. You can sign in now.",
        error: (requestError) => requestError.response?.data?.message || "Could not activate your account.",
      });
      setActivated(true);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not activate your account.");
    } finally { setSubmitting(false); }
  };

  return (
    <AuthSplitLayout eyebrow="Teacher account setup" title={activated ? "You're all set" : "Create your password"} description={activated ? "Your StudySync teacher account is ready." : invitation ? `Welcome, ${invitation.full_name}. Set a password to activate your account.` : "Checking your secure invitation link…"}>
      {activated ? <Link to="/login" className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">Go to sign in</Link> : error && !invitation ? <div><p role="alert" className="mb-4 text-sm text-rose-600">{error}</p><Link to="/login" className="text-sm font-semibold text-indigo-700">Go to sign in</Link></div> : invitation && <form className="space-y-4" onSubmit={submit}>
        <Input label="Password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} />
        <Input label="Confirm password" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} error={error} />
        <p className="text-xs text-slate-500">Use at least 8 characters. Your password is securely hashed before it is stored.</p>
        <Button type="submit" loading={submitting} className="w-full">Create password and activate</Button>
      </form>}
    </AuthSplitLayout>
  );
}

export default ActivateTeacher;
