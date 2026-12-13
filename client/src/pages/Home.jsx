import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const features = [
  ["Dashboard", "See everyone’s solved count, rating and streak side by side.", "/screens/dashboard.png"],
  ["Contest post-mortems", "After each contest, see who got stuck where and why.", "/screens/contests.png"],
  ["Spoiler-safe POTD", "Solve first, then read how your friends approached it.", "/screens/potd.png"],
  ["Doubts and leaderboard", "Ask the right teammate and see who helps the most.", "/screens/leaderboard.png"],
];

const steps = [
  ["Create a team", "Sign in with Google and add your coding profiles."],
  ["Share the invite code", "Send it to your friends so they can join."],
  ["Solve together", "Take contests, discuss, and keep the streak going."],
];

const button =
  "inline-block rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 dark:text-slate-950";

function Logo() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path
        d="M10 11l-5 5 5 5M22 11l5 5-5 5M18 10l-4 12"
        fill="none"
        stroke="#0f7b4f"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ThemeIcon({ dark }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {dark ? (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
      ) : (
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />
      )}
    </svg>
  );
}

function Shot({ src, alt }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 bg-indigo-50 dark:border-slate-800">
      <span className="absolute inset-0 grid place-items-center text-indigo-700 dark:text-indigo-600">
        {alt}
      </span>
      <img
        src={src}
        alt={alt}
        className="relative h-full w-full object-cover object-top"
        onError={(e) => (e.currentTarget.style.display = "none")}
      />
    </div>
  );
}

export default function Home() {
  const { user, loading } = useAuth();
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  const toggleTheme = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setDark(next);
  };

  if (!loading && user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex min-h-screen flex-col">
        <nav className="bg-[#0f7b4f] text-white dark:bg-[#1c2a22]">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-3">
            <Link to="/" className="flex items-center gap-3 text-xl font-bold">
              <Logo />
              Coding Squad
            </Link>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                className="grid h-9 w-9 place-items-center rounded-md border border-white/40 hover:bg-white/10"
              >
                <ThemeIcon dark={dark} />
              </button>
              <Link
                to="/login"
                className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-[#0f7b4f]"
              >
                Log in
              </Link>
            </div>
          </div>
        </nav>

        <header className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center gap-12 px-8 py-10 lg:flex-row">
          <div className="flex-1">
            <h1 className="mb-5 text-4xl font-bold leading-tight xl:text-5xl">
              Prepare for coding interviews with your friends
            </h1>
            <p className="mb-7 text-lg text-slate-600 dark:text-slate-400">
              Contests, daily problems and doubts in one place for your whole team.
            </p>
            <Link to="/login" className={button}>
              Continue with Google
            </Link>
          </div>
          <div className="w-full flex-[1.3]">
            <Shot src="/screens/team-dashboard.png" alt="Team dashboard preview" />
          </div>
        </header>

        <section className="bg-slate-50 px-8 py-8 text-center dark:bg-slate-900">
          <h2 className="mb-2 text-2xl font-bold">Solving alone, it’s easy to stop</h2>
          <p className="text-slate-600 dark:text-slate-400">
            When your squad can see your progress, showing up gets easier.
          </p>
        </section>
      </div>

      <section className="mx-auto max-w-6xl px-8 py-14">
        {features.map(([title, text, src], i) => (
          <div
            key={title}
            className={`flex flex-col items-center gap-12 border-t border-slate-200 py-10 dark:border-slate-800 ${
              i % 2 ? "md:flex-row-reverse" : "md:flex-row"
            }`}
          >
            <div className="flex-1">
              <h3 className="mb-3 text-2xl font-semibold">{title}</h3>
              <p className="text-slate-600 dark:text-slate-400">{text}</p>
            </div>
            <div className="w-full flex-[1.4]">
              <Shot src={src} alt={title} />
            </div>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-8 pb-16">
        <h2 className="mb-8 text-3xl font-bold">How it works</h2>
        <div className="grid gap-10 md:grid-cols-3">
          {steps.map(([title, text], i) => (
            <div key={title}>
              <p className="text-3xl font-bold text-indigo-600">{i + 1}</p>
              <h3 className="my-2 text-lg font-semibold">{title}</h3>
              <p className="text-slate-600 dark:text-slate-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#14211a] px-8 py-16 text-center text-white">
        <h2 className="mb-6 text-3xl font-bold">Bring your squad</h2>
        <Link to="/login" className={button}>
          Continue with Google
        </Link>
      </section>

      <footer className="mx-auto flex max-w-6xl justify-end gap-6 px-8 py-7 text-sm">
        <Link to="/terms">Terms</Link>
        <Link to="/privacy">Privacy</Link>
      </footer>
    </div>
  );
}