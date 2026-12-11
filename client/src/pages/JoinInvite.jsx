import { useEffect, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useJoinTeam from "../hooks/useJoinTeam";
import {
  clearPendingInvite,
  isValidInviteCode,
  normalizeInviteCode,
  savePendingInvite,
} from "../utils/pendingInvite";

const TITLES = {
  NOT_FOUND: "Invite link not valid",
  ALREADY_MEMBER: "You are already in this team",
  TEAM_FULL: "This team is full",
  RATE_LIMITED: "Too many attempts",
  NETWORK: "Could not reach the server",
  UNKNOWN: "Something went wrong",
};

function Spinner() {
  return (
    <span
      className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 dark:border-slate-700"
      aria-hidden="true"
    />
  );
}

export default function JoinInvite() {
  const params = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { status, team, error, join } = useJoinTeam();
  const startedRef = useRef(false);

  const code = normalizeInviteCode(params.code);
  const valid = isValidInviteCode(code);

  // Decide what to do: bad code, logged out, or join now
  useEffect(() => {
    if (authLoading) return;

    if (!valid) {
      clearPendingInvite();
      return;
    }

    if (!user) {
      savePendingInvite(code);
      navigate("/login", { replace: true });
      return;
    }

    if (startedRef.current) return; // guards against double run in StrictMode
    startedRef.current = true;
    join(code);
  }, [authLoading, user, valid, code, join, navigate]);

  // Pending code is no longer needed once the join finished
  useEffect(() => {
    if (status === "success" || status === "error") clearPendingInvite();
  }, [status]);

  // After success, go to the dashboard
  useEffect(() => {
    if (status !== "success") return;
    const t = setTimeout(() => navigate("/", { replace: true }), 1500);
    return () => clearTimeout(t);
  }, [status, navigate]);

  let view;
  if (!valid) {
    view = {
      kind: "error",
      title: TITLES.NOT_FOUND,
      message: "This invite link does not look right. Ask your friend to share it again.",
    };
  } else if (authLoading) {
    view = { kind: "loading", text: "Checking your login..." };
  } else if (!user) {
    view = { kind: "loading", text: "Taking you to login..." };
  } else if (status === "success") {
    view = { kind: "success" };
  } else if (status === "error") {
    view = {
      kind: "error",
      title: TITLES[error.code] || TITLES.UNKNOWN,
      message: error.message,
      canRetry: error.code === "NETWORK",
    };
  } else {
    view = { kind: "loading", text: "Joining the team..." };
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="w-full max-w-md text-center" role="status" aria-live="polite">
        {view.kind === "loading" && (
          <div className="flex flex-col items-center gap-4">
            <Spinner />
            <p className="text-sm text-slate-600 dark:text-slate-400">{view.text}</p>
          </div>
        )}

        {view.kind === "success" && (
          <div className="flex flex-col items-center gap-2">
            <h1 className="text-2xl font-semibold">You are in.</h1>
            <p className="text-slate-600 dark:text-slate-400">
              Welcome to <span className="font-medium text-indigo-600">{team?.name}</span>.
            </p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-500">
              Taking you to the dashboard...
            </p>
          </div>
        )}

        {view.kind === "error" && (
          <div className="flex flex-col items-center gap-3">
            <h1 className="text-2xl font-semibold">{view.title}</h1>
            <p className="text-slate-600 dark:text-slate-400">{view.message}</p>
            <div className="mt-4 flex items-center gap-3">
              {view.canRetry && (
                <button
                  type="button"
                  onClick={() => join(code)}
                  className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
                >
                  Try again
                </button>
              )}
              <Link
                to="/"
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 dark:text-slate-950"
              >
                Go to dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}