import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ErrorState } from "../components/UI";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { user, login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isRegister) await register({ email, password });
      else await login({ email, password });
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to authenticate. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-canvas p-5 text-slate-100">
      <section className="w-full max-w-md rounded-2xl border border-line bg-panel p-7 shadow-panel">
        <div className="mb-7 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-cyan text-[#06110f]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold tracking-tight">SentinelDesk</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">SOC Platform</p>
          </div>
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan">
          {isRegister ? "Create your account" : "Welcome back"}
        </p>
        <h1 className="mt-2 text-2xl font-bold">{isRegister ? "Join SentinelDesk" : "Sign in"}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          {isRegister
            ? "Create an account to access the shared incident workspace."
            : "Sign in to review and manage security incidents."}
        </p>
        {error && <div className="mt-5"><ErrorState message={error} /></div>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Email</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-300">Password</span>
            <input
              type="password"
              name="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
              minLength={isRegister ? 12 : 1}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input"
            />
            {isRegister && <span className="mt-2 block text-xs text-slate-500">Use 12 to 128 characters.</span>}
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-cyan px-4 py-2.5 text-sm font-bold text-[#07110f] disabled:opacity-60"
          >
            {submitting ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">
          {isRegister ? "Already registered?" : "New to SentinelDesk?"}{" "}
          <Link className="font-semibold text-cyan hover:underline" to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
        <p className="mt-5 border-t border-line pt-4 text-xs leading-5 text-slate-500">
          All registered accounts share access to the same demo workspace. Do not enter real incident data.
        </p>
      </section>
    </main>
  );
}
