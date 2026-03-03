import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getErrorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  return "Something went wrong. Please try again.";
}

export function LoginPage() {
  const { login, user, isAdmin, loading, resetPassword } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);

  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const [resetBusy, setResetBusy] = useState(false);

  const normalizedEmail = useMemo(() => email.trim().toLowerCase(), [email]);

  const canSubmit = useMemo(() => {
    if (loading || busy) return false;
    if (!normalizedEmail || !password) return false;
    if (!isValidEmail(normalizedEmail)) return false;
    return true;
  }, [loading, busy, normalizedEmail, password]);

  const canReset = useMemo(() => {
    if (loading || resetBusy) return false;
    if (!normalizedEmail) return false;
    if (!isValidEmail(normalizedEmail)) return false;
    return true;
  }, [loading, resetBusy, normalizedEmail]);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      nav("/", { replace: true });
    }
  }, [loading, user, isAdmin, nav]);

  useEffect(() => {
    if (!loading && user && !isAdmin) {
      setErr("This account is not authorized for admin access.");
    }
  }, [loading, user, isAdmin]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    setErr(null);
    setInfo(null);
    setBusy(true);

    try {
      await login(normalizedEmail, password);
    } catch (e: unknown) {
      setErr(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function onForgotPassword() {
    setErr(null);
    setInfo(null);

    if (!normalizedEmail) {
      setErr("Enter your email above, then click “Forgot password?”");
      return;
    }
    if (!isValidEmail(normalizedEmail)) {
      setErr("Please enter a valid email address first.");
      return;
    }

    setResetBusy(true);
    try {
      await resetPassword(normalizedEmail);
      setInfo("Password reset email sent. Check your inbox (and spam folder).");
    } catch (e: unknown) {
      setErr(getErrorMessage(e));
    } finally {
      setResetBusy(false);
    }
  }

  return (
    <div className="authWrap">
      <div className="authCard">
        <div className="authHeader">
          <div className="badge" style={{ marginBottom: 10 }}>
            Admin Panel • Secure Access
          </div>
          <h1 className="h1">Deler Bhai Admin</h1>
          <div className="sub">Sign in to manage users, vendors, brands, and approvals.</div>
        </div>

        <div className="card">
          <div className="cardInner">
            <form className="grid" onSubmit={onSubmit}>
              <div className="grid" style={{ gap: 8 }}>
                <label className="label" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@company.com"
                  autoComplete="email"
                  inputMode="email"
                  spellCheck={false}
                  disabled={busy || loading || resetBusy}
                  aria-invalid={!!err}
                />
                {email.length > 0 && !isValidEmail(normalizedEmail) && (
                  <div className="helpText">Please enter a valid email address.</div>
                )}
              </div>

              <div className="grid" style={{ gap: 8 }}>
                <div className="row">
                  <label className="label" htmlFor="password">
                    Password
                  </label>

                  <button
                    type="button"
                    className="btn btnGhost"
                    onClick={onForgotPassword}
                    disabled={!canReset}
                    style={{ padding: "6px 10px", fontSize: 12, fontWeight: 800 }}
                  >
                    {resetBusy ? "Sending…" : "Forgot password?"}
                  </button>
                </div>

                <div className="inputWrap">
                  <input
                    id="password"
                    className="input"
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    disabled={busy || loading || resetBusy}
                    aria-invalid={!!err}
                    style={{ paddingRight: 82 }}
                  />
                  <button
                    type="button"
                    className="btn btnGhost inputRightBtn"
                    onClick={() => setShowPass((s) => !s)}
                    disabled={busy || loading || resetBusy}
                    aria-label={showPass ? "Hide password" : "Show password"}
                  >
                    {showPass ? "Hide" : "Show"}
                  </button>
                </div>

                <div className="kbdHint">
                  <span>Tip: Press Enter to sign in</span>
                  <span className="kbd">Enter</span>
                </div>
              </div>

              {err && <div className="errorBox">{err}</div>}
              {info && (
                <div
                  className="errorBox"
                  style={{
                    borderColor: "rgba(34,197,94,0.45)",
                    background: "rgba(34,197,94,0.10)",
                  }}
                >
                  {info}
                </div>
              )}

              <button className="btn btnPrimary btnFull" type="submit" disabled={!canSubmit}>
                {busy ? "Signing in…" : loading ? "Checking…" : "Sign in"}
              </button>

              <div className="divider" />

              <div className="helpText">
                Protected admin area. Unauthorized access is prohibited.
              </div>
            </form>
          </div>
        </div>

        <div className="helpText" style={{ marginTop: 12, textAlign: "center" }}>
          © {new Date().getFullYear()} Deler Bhai Admin
        </div>
      </div>
    </div>
  );
}