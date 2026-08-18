import { FormEvent, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function AdminLogin() {
  const { session, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (session) {
    const from = (location.state as any)?.from?.pathname ?? "/admin";
    return <Navigate to={from} replace />;
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) setError(error);
    else navigate("/admin");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-base px-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-lg border border-border-subtle bg-surface-raised p-8">
        <h1 className="text-[24px]">Sign in</h1>
        <p className="mt-1 text-[14px] text-text-secondary">Admin access only.</p>

        <label className="mt-6 block text-[13px] font-medium text-text-secondary">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] text-text-primary outline-none focus:border-border-mid"
        />

        <label className="mt-4 block text-[13px] font-medium text-text-secondary">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] text-text-primary outline-none focus:border-border-mid"
        />

        {error && <p className="mt-3 text-[13px] text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 h-9 w-full rounded-md bg-brand-teal text-[14px] font-semibold text-text-inverse hover:bg-brand-teal-dim transition-colors disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
