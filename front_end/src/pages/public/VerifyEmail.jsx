import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button, Card } from "../../components/ui/index.js";
import AuthSplitLayout from "../../layouts/AuthSplitLayout.jsx";
import api from "../../api/axios.js";

function VerifyEmail() {
  const [params] = useSearchParams();
  const [state, setState] = useState("Verifying your email…");
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const token = params.get("token");
    if (!token) { setState("This verification link is invalid or incomplete."); return; }
    api.post("/auth/verify-email", { token }, { suppressErrorToast: true })
      .then(() => { setOk(true); setState("Email verified. Your school administrator will review your registration."); })
      .catch((error) => setState(error.response?.data?.message || "This verification link is invalid, expired, or already used."));
  }, [params]);
  return <AuthSplitLayout eyebrow="Email verification" title={ok ? "Email verified" : "Verify your email"} description="Secure your StudySync account before you get started."><Card className="p-6"><p role="status" className="text-sm leading-6 text-slate-700">{state}</p>{ok && <Link to="/login"><Button className="mt-5 w-full">Continue to sign in</Button></Link>}</Card></AuthSplitLayout>;
}
export default VerifyEmail;
