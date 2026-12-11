import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { BookOpen, Check, Copy, LogOut, Settings } from "lucide-react";
import Logo from "../Logo.jsx";
import ThemeToggle from "../ThemeToggle.jsx";
import NotificationBell from "./NotificationBell.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { getTeam } from "../../api/team.js";

const ITEMS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/contests", label: "Contests" },
  { to: "/potd", label: "POTD" },
  { to: "/doubts", label: "Doubts" },
  { to: "/meetings", label: "Meetings" },
  { to: "/leaderboard", label: "Leaderboard" },
];

// Shared style for items inside the profile dropdown
const MENU_ITEM =
  "flex w-full items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800";

// Square icon buttons in the top bar (bell, invite code)
const BAR_BUTTON =
  "rounded-md border border-slate-200 text-slate-700 transition hover:border-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:text-slate-200 dark:hover:border-slate-500";

// Invite code button after the code is copied (theme green)
const BAR_BUTTON_COPIED =
  "rounded-md border border-indigo-600 bg-indigo-50 text-indigo-700 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [team, setTeam] = useState(null);
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    getTeam().then(setTeam);
  }, []);

  const copyCode = async () => {
    // Turn green instantly on click, then copy
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    try {
      await navigator.clipboard.writeText(team.inviteCode);
    } catch {
      // Clipboard can be blocked by the browser; nothing else to do
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    // Solid background, no blur: the page stays flat and readable
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-6">
        {/* Left: logo + app name + team info */}
        <div className="flex shrink-0 items-center gap-3">
          <Logo size={28} />
          <div className="hidden leading-tight sm:block">
            <p className="font-display text-lg">Coding Squad</p>
            {team ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {team.name}, {team.memberCount}{" "}
                {team.memberCount === 1 ? "member" : "members"}
              </p>
            ) : (
              // Loading skeleton
              <div className="mt-1 h-3 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            )}
          </div>
        </div>

        {/* Center: nav links. Only the active item gets a pill */}
        <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {ITEMS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isActive
                    ? "bg-indigo-50 font-semibold text-indigo-700"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right: invite code, theme, bell, profile */}
        <div className="flex shrink-0 items-center gap-2">
          {team && (
            <button
              type="button"
              onClick={copyCode}
              title="Copy invite code"
              className={`num flex items-center gap-2 px-3 py-1.5 text-sm ${
                copied ? BAR_BUTTON_COPIED : BAR_BUTTON
              }`}
            >
              {team.inviteCode}
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          )}

          <ThemeToggle />

          <NotificationBell />

          {/* Profile menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Profile menu"
              className="num flex h-9 w-9 items-center justify-center overflow-hidden rounded-md bg-slate-900 text-xs font-medium text-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:bg-slate-100 dark:text-slate-900 dark:focus-visible:ring-offset-slate-950"
            >
              {user.photoUrl ? (
                <img src={user.photoUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                initials(user.name)
              )}
            </button>

            {menuOpen && (
              <>
                {/* Click outside to close */}
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 z-20 mt-2 w-56 rounded-md border border-slate-200 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-950">
                  <div className="px-3 py-2">
                    <p className="font-medium">{user.name}</p>
                    {user.email && (
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {user.email}
                      </p>
                    )}
                  </div>

                  <div className="my-1 h-px bg-slate-200 dark:bg-slate-800" />

                  <Link to="/my-space" onClick={() => setMenuOpen(false)} className={MENU_ITEM}>
                    <BookOpen size={16} />
                    My Space
                  </Link>
                  <Link to="/settings" onClick={() => setMenuOpen(false)} className={MENU_ITEM}>
                    <Settings size={16} />
                    Settings
                  </Link>

                  <div className="my-1 h-px bg-slate-200 dark:bg-slate-800" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded px-3 py-2 text-sm text-red-600 hover:bg-slate-100 dark:text-red-400 dark:hover:bg-slate-800"
                  >
                    <LogOut size={16} />
                    Log out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}