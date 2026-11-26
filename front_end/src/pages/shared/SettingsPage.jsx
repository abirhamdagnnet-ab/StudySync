import { useEffect, useState } from "react";
import { KeyRound } from "lucide-react";
import { Badge, Button, Card, Input } from "../../components/ui/index.js";
import useAuth from "../../hooks/useAuth.js";
import * as authApi from "../../api/auth.api.js";
import { decideStudent, listPendingStudents } from "../../api/admin.api.js";
import { notifyError, notifyPromise } from "../../utils/toast.js";

function SettingsPage() {
  const { user } = useAuth();
  const [passwords, setPasswords] = useState({ current_password: "", new_password: "", confirm_password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState([]);
  const [decisionBusy, setDecisionBusy] = useState(null);
  const refreshPending = () => listPendingStudents().then(setPending).catch(() => {});
  useEffect(() => { if (user?.role === "admin") refreshPending(); }, [user?.role]);

  const submitPassword = async (event) => {
    event.preventDefault();
    setError("");
    if (passwords.new_password.length < 8) { setError("New password must be at least 8 characters."); return; }
    if (passwords.new_password !== passwords.confirm_password) { setError("New passwords do not match."); return; }
    if (passwords.new_password === passwords.current_password) { setError("New password must differ from your current password."); return; }
    setBusy(true);
    try {
      await notifyPromise(authApi.changePassword({ current_password: passwords.current_password, new_password: passwords.new_password }), {
        loading: "Updating password...", success: "Password updated successfully.",
        error: (cause) => cause.response?.data?.message || "Could not update password.",
      });
      setPasswords({ current_password: "", new_password: "", confirm_password: "" });
    } catch { /* toast reports the failure */ }
    finally { setBusy(false); }
  };

  const review = async (student, approved) => {
    setDecisionBusy(student.id);
    try {
      await notifyPromise(decideStudent(student.id, approved), {
        loading: approved ? "Approving student..." : "Rejecting registration...",
        success: approved ? "Student approved and notified." : "Student registration rejected and notification sent.",
        error: (cause) => cause.response?.data?.message || "Could not update registration.",
      });
      await refreshPending();
    } catch { /* toast reports the failure */ }
    finally { setDecisionBusy(null); }
  };

  return <div className="space-y-6"><section><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">{user?.role} workspace</p><h2 className="mt-2 text-2xl font-extrabold text-slate-950">Settings</h2><p className="mt-2 text-sm text-slate-500">Manage your account security and preferences.</p></section>
    <Card className="max-w-2xl p-5 sm:p-6"><div className="mb-5"><h3 className="font-bold text-slate-900">Change password</h3><p className="mt-1 text-sm text-slate-500">Confirm your current password before setting a new one.</p></div><form onSubmit={submitPassword} className="space-y-4" noValidate><Input label="Current password" type="password" autoComplete="current-password" icon={<KeyRound size={17} />} value={passwords.current_password} onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })} required minLength={8} /><Input label="New password" type="password" autoComplete="new-password" icon={<KeyRound size={17} />} value={passwords.new_password} onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })} required minLength={8} maxLength={128} /><Input label="Confirm new password" type="password" autoComplete="new-password" icon={<KeyRound size={17} />} value={passwords.confirm_password} onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })} required minLength={8} maxLength={128} error={error} /><Button type="submit" loading={busy}>Update password</Button></form></Card>
    {user?.role === "admin" && <Card className="overflow-hidden"><div className="border-b border-slate-100 px-5 py-4"><h3 className="font-bold text-slate-900">Student registration management</h3><p className="mt-1 text-sm text-slate-500">Review email-verified registrations waiting for approval.</p></div>{pending.length ? <div className="divide-y divide-slate-100">{pending.map((student) => <div key={student.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="font-semibold text-slate-900">{student.full_name}</p><p className="mt-1 text-sm text-slate-600">{student.email}</p><p className="mt-1 text-xs text-slate-500">Registered {new Date(student.created_at).toLocaleDateString()} <Badge className="ml-2" tone="amber">Pending approval</Badge></p></div><div className="flex gap-2"><Button variant="secondary" disabled={decisionBusy === student.id} onClick={() => review(student, false)}>Reject</Button><Button loading={decisionBusy === student.id} onClick={() => review(student, true)}>Approve</Button></div></div>)}</div> : <p className="p-5 text-sm text-slate-500">No pending student registrations.</p>}</Card>}
  </div>;
}
export default SettingsPage;
