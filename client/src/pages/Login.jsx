import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Logo from "../components/Logo.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
import CodePanel from "../components/CodePanel.jsx";
import Field, { inputClass } from "../components/Field.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const ERROR_MESSAGES = {
  access_denied: "Google permission was denied. Please allow access to sign in.",
  login_failed: "Login failed. Please try again.",
  invalid_credentials: "Wrong email or password.",
};

export default function Login() {
  const { code } = useParams(); // present on /join/:code
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [searchParams] = useSearchParams();
  const errorKey = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);

  const errorMessage =
    formError ||
    (errorKey ? ERROR_MESSAGES[errorKey] || "Something went wrong. Please try again." : null);

  // Invite link opened while logged out: remember the code so we can
  // join the team automatically after login.
  useEffect(() => {
    if (code) localStorage.setItem("pendingInviteCode", code);
  }, [code]);

  const goToApp = () => navigate("/dashboard", { replace: true });

  const handleGoogleLogin = async () => {
    setFormError(null);
    try {
      await login("google");
      goToApp();
    } catch {
      setFormError(ERROR_MESSAGES.login_failed);
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (!email.trim() || !password) {
      setFormError("Please enter your email and password.");
      return;
    }
    setBusy(true);
    try {
      await login("email", { email, password });
      goToApp();
    } catch (err) {
      setFormError(ERROR_MESSAGES[err.message] || ERROR_MESSAGES.login_failed);
      setBusy(false);
    }
  };

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: info panel (hidden on small screens) */}
      <CodePanel />

      {/* Right: login */}
      <div className="flex min-h-screen flex-col">
        <header className="flex justify-end p-6">
          <ThemeToggle />
        </header>

        <main className="flex flex-1 items-center justify-center px-8 pb-12">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex items-center gap-3">
              <Logo size={36} />
              <span className="font-display text-2xl">Coding Squad</span>
            </div>

            <h1 className="font-display text-3xl leading-tight">Log in</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Prep for coding interviews with your friends, together.
            </p>

            {code && (
              <p className="mt-5 border-l-2 border-indigo-600 py-1 pl-3 text-sm text-indigo-700">
                You’ve been invited to a team. Log in to join it.
              </p>
            )}

            {errorMessage && (
              <p
                role="alert"
                className="mt-5 border-l-2 border-red-600 py-1 pl-3 text-sm text-red-700 dark:text-red-400"
              >
                {errorMessage}
              </p>
            )}

            {/* Option 1: Google */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="mt-8 flex w-full items-center justify-center gap-3 rounded-md border border-slate-300 px-4 py-3 text-base font-medium transition hover:border-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:hover:border-slate-500"
            >
              <GoogleIcon />
              Continue with Google
            </button>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Calendar permission is asked later, only when you create a meeting.
            </p>
          </div>
        </main>

        <footer className="flex justify-center gap-6 pb-6 text-sm text-slate-500 dark:text-slate-400">
          <Link to="/terms" className="underline hover:text-slate-900 dark:hover:text-slate-100">
            Terms
          </Link>
          <Link to="/privacy" className="underline hover:text-slate-900 dark:hover:text-slate-100">
            Privacy
          </Link>
        </footer>
      </div>
    </div>
  );
}

function Divider() {
  return (
    <div className="my-6 flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
      <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      or
      <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}