import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import CodePanel from "../components/CodePanel.jsx";
import Field, { inputClass } from "../components/Field.jsx";
import OnboardingHeader from "../components/OnboardingHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { CODE_LENGTH, createTeam, isValidCodeFormat, joinTeam } from "../api/team.js";

const JOIN_ERRORS = {
  invalid_code: "No team found with that code. Check it and try again.",
  team_full: "This team is not accepting new members right now.",
};
const GENERIC_ERROR = "Something went wrong. Please try again.";

export default function TeamSetup() {
  const { team, setTeam } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("create");
  const [teamName, setTeamName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const autoTried = useRef(false);

  // Opened an invite link earlier? Join that team automatically (once)
  useEffect(() => {
    if (autoTried.current) return;
    autoTried.current = true;

    const pending = localStorage.getItem("pendingInviteCode");
    if (!pending) return;
    localStorage.removeItem("pendingInviteCode");

    setMode("join");
    setCode(pending.toUpperCase());
    setBusy(true);
    joinTeam(pending)
      .then((t) => {
        setTeam(t);
        navigate("/dashboard", { replace: true });
      })
      .catch((err) => {
        setError(JOIN_ERRORS[err.message] || GENERIC_ERROR);
        setBusy(false);
      });
  }, [navigate, setTeam]);

  // Already in a team? Nothing to set up
  if (team) return <Navigate to="/dashboard" replace />;

  const switchMode = (next) => {
    setMode(next);
    setError(null);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError(null);
    const name = teamName.trim();
    if (name.length < 3 || name.length > 30) {
      return setError("Team name must be 3 to 30 characters.");
    }
    setBusy(true);
    try {
      const t = await createTeam({ name });
      setTeam(t);
      navigate("/dashboard", { replace: true });
    } catch {
      setError(GENERIC_ERROR);
      setBusy(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setError(null);
    if (!isValidCodeFormat(code)) {
      return setError(`The invite code has ${CODE_LENGTH} characters (letters and numbers).`);
    }
    setBusy(true);
    try {
      const t = await joinTeam(code);
      setTeam(t);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(JOIN_ERRORS[err.message] || GENERIC_ERROR);
      setBusy(false);
    }
  };

  const buttonClass =
    "w-full rounded-md bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-60 dark:text-slate-950 dark:focus-visible:ring-offset-slate-950";

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <CodePanel />

      <div className="flex min-h-screen flex-col">
        <OnboardingHeader />

        <main className="flex flex-1 items-center justify-center px-8 pb-12">
          <div className="w-full max-w-sm">
            <p className="num text-sm text-indigo-700">Step 2 of 2</p>
            <h1 className="font-display mt-1 text-3xl leading-tight">Your team</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Start a new squad or join your friends with an invite code.
            </p>

            {/* Create / Join switch */}
            <div role="tablist" className="mt-6 flex gap-1 border-b border-slate-200 dark:border-slate-800">
              {[
                ["create", "Create a team"],
                ["join", "Join with code"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={mode === key}
                  onClick={() => switchMode(key)}
                  className={`-mb-px border-b-2 px-3 py-2 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    mode === key
                      ? "border-indigo-600 font-semibold text-indigo-700"
                      : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {error && (
              <p
                role="alert"
                className="mt-5 border-l-2 border-red-600 py-1 pl-3 text-sm text-red-700 dark:text-red-400"
              >
                {error}
              </p>
            )}

            {mode === "create" ? (
              <form onSubmit={handleCreate} className="mt-6 space-y-4" noValidate>
                <Field
                  id="teamName"
                  label="Team name"
                  hint="You will be the admin. Your invite code is created for you."
                >
                  <input
                    id="teamName"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className={inputClass}
                    type="text"
                    maxLength={30}
                    placeholder="e.g. Code Ninjas"
                  />
                </Field>
                <button type="submit" disabled={busy} className={buttonClass}>
                  {busy ? "Creating..." : "Create team"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleJoin} className="mt-6 space-y-4" noValidate>
                <Field id="code" label="Invite code" hint="Ask your team admin for the 8-character code.">
                  <input
                    id="code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s/g, ""))}
                    className={`${inputClass} num uppercase tracking-widest`}
                    type="text"
                    maxLength={CODE_LENGTH}
                    autoComplete="off"
                    placeholder="K7M2QX9P"
                  />
                </Field>
                <button type="submit" disabled={busy} className={buttonClass}>
                  {busy ? "Joining..." : "Join team"}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}