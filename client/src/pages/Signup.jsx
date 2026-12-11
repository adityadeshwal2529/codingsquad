import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Logo from "../components/Logo.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
import CodePanel from "../components/CodePanel.jsx";
import Field, { inputClass } from "../components/Field.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { OTP_RESEND_MS } from "../api/auth.js";

const ERRORS = {
  invalid_name: "Please enter your name.",
  invalid_email: "Please enter a valid email address.",
  weak_password: "Password must be at least 6 characters.",
  email_taken: "An account with this email already exists. Try logging in.",
  resend_too_soon: "Please wait a few seconds before asking for a new code.",
  invalid_otp: "That code is not correct. Please check and try again.",
  otp_expired: "This code has expired. Request a new one.",
  too_many_attempts: "Too many wrong attempts. Request a new code.",
};

const buttonClass =
  "w-full rounded-md bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-60 dark:text-slate-950 dark:focus-visible:ring-offset-slate-950";

export default function Signup() {
  const { user, requestSignupOtp, verifySignupOtp } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState("form"); // "form" | "otp"
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [code, setCode] = useState("");
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0); // seconds left before "Resend" works

  const bind = (field) => ({
    id: field,
    value: form[field],
    onChange: (e) => setForm((f) => ({ ...f, [field]: e.target.value })),
    className: inputClass,
  });

  // Resend countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // Already logged in? Skip sign up
  if (user) return <Navigate to="/dashboard" replace />;

  // Step 1: validate the form and send the code
  const sendCode = async ({ isResend = false } = {}) => {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await requestSignupOtp({
        name: form.name,
        email: form.email,
        password: form.password,
      });
      setStep("otp");
      setCode("");
      setCooldown(Math.ceil(OTP_RESEND_MS / 1000));
      if (isResend) setInfo("A new code has been sent.");
    } catch (err) {
      setError(ERRORS[err.message] || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError(ERRORS.invalid_name);
    if (form.password.length < 6) return setError(ERRORS.weak_password);
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    sendCode();
  };

  // Step 2: check the code, create the account
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (code.length !== 6) return setError("Enter the 6-digit code.");

    setBusy(true);
    try {
      await verifySignupOtp({ email: form.email, code });
      navigate("/onboarding/profile", { replace: true });
    } catch (err) {
      setError(ERRORS[err.message] || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const editDetails = () => {
    setStep("form");
    setCode("");
    setError(null);
    setInfo(null);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <CodePanel />

      <div className="flex min-h-screen flex-col">
        <header className="flex justify-end p-4">
          <ThemeToggle />
        </header>

        <main className="flex flex-1 items-center justify-center px-8 pb-8">
          <div className="w-full max-w-sm">
            <div className="mb-6 flex items-center gap-3">
              <Logo size={36} />
              <span className="font-display text-2xl">Coding Squad</span>
            </div>

            {step === "form" ? (
              <>
                <h1 className="font-display text-3xl leading-tight">Create your account</h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                  Takes a minute. Your profile comes next.
                </p>
              </>
            ) : (
              <>
                <h1 className="font-display text-3xl leading-tight">Verify your email</h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                  We sent a 6-digit code to{" "}
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {form.email.trim().toLowerCase()}
                  </span>
                  . It is valid for 10 minutes.
                </p>
              </>
            )}

            {error && (
              <p
                role="alert"
                className="mt-5 border-l-2 border-red-600 py-1 pl-3 text-sm text-red-700 dark:text-red-400"
              >
                {error}
              </p>
            )}

            {info && (
              <p
                role="status"
                className="mt-5 border-l-2 border-indigo-600 py-1 pl-3 text-sm text-indigo-700 dark:text-indigo-600"
              >
                {info}
              </p>
            )}

            {step === "form" ? (
              <form onSubmit={handleFormSubmit} className="mt-6 space-y-4" noValidate>
                <Field id="name" label="Full name">
                  <input {...bind("name")} type="text" autoComplete="name" />
                </Field>
                <Field id="email" label="Email">
                  <input
                    {...bind("email")}
                    type="email"
                    autoComplete="email"
                    placeholder="you@gmail.com"
                  />
                </Field>
                <Field id="password" label="Password" hint="At least 6 characters.">
                  <input {...bind("password")} type="password" autoComplete="new-password" />
                </Field>
                <Field id="confirm" label="Confirm password">
                  <input {...bind("confirm")} type="password" autoComplete="new-password" />
                </Field>

                <button type="submit" disabled={busy} className={buttonClass}>
                  {busy ? "Sending code..." : "Sign up"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleOtpSubmit} className="mt-6 space-y-4" noValidate>
                <Field id="code" label="Verification code">
                  <input
                    id="code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className={`${inputClass} text-center font-mono text-xl tracking-[0.5em]`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="------"
                    autoFocus
                  />
                </Field>

                {import.meta.env.DEV && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Mock mode: no real email is sent. Open the browser console to see the code.
                  </p>
                )}

                <button type="submit" disabled={busy} className={buttonClass}>
                  {busy ? "Verifying..." : "Verify and create account"}
                </button>

                <div className="flex items-center justify-between text-sm">
                  <button
                    type="button"
                    onClick={editDetails}
                    className="text-slate-600 underline dark:text-slate-400"
                  >
                    Change email
                  </button>
                  <button
                    type="button"
                    disabled={busy || cooldown > 0}
                    onClick={() => sendCode({ isResend: true })}
                    className="font-medium text-indigo-700 underline disabled:no-underline disabled:opacity-50"
                  >
                    {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
                  </button>
                </div>
              </form>
            )}

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
              Already have an account?{" "}
              <Link to="/login" className="font-medium text-indigo-700 underline">
                Log in
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}