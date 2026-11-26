import { Card } from "../../components/ui/index.js";

function AdminSettingsPage() {
  return <div className="space-y-6"><section><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Administration</p><h2 className="mt-2 text-2xl font-extrabold text-slate-950">Settings</h2><p className="mt-2 text-sm text-slate-500">StudySync account and platform settings.</p></section><Card className="max-w-2xl p-5"><h3 className="font-bold text-slate-900">Account approval</h3><p className="mt-2 text-sm leading-6 text-slate-600">Student registrations require email verification and admin approval. Review pending registrations from the admin dashboard or Users page.</p></Card></div>;
}
export default AdminSettingsPage;
