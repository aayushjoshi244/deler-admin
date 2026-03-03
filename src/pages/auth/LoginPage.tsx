import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export function LoginPage() {
  const { login, user, isAdmin, loading } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      nav("/", { replace: true });
    }
  }, [loading, user, isAdmin, nav]);

  return (
    <div style={{ padding: 16, maxWidth: 420 }}>
      <h2>Admin Login</h2>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setErr(null);
          setBusy(true);

          try {
            await login(email.trim(), password);
            // redirect happens in useEffect after admin check completes
          } catch (e: unknown) {
            setErr(e instanceof Error ? e.message : "Login failed");
          } finally {
            setBusy(false);
          }
        }}
      >
        <div style={{ marginBottom: 10 }}>
          <label>Email</label>
          <input
            style={{ width: "100%", padding: 8 }}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Password</label>
          <input
            style={{ width: "100%", padding: 8 }}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>

        {err && <div style={{ color: "crimson", marginBottom: 10 }}>{err}</div>}

        <button disabled={busy} type="submit">
          {busy ? "Logging in…" : "Login"}
        </button>
      </form>
    </div>
  );
}