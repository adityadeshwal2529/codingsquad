import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Check, Copy, LogOut } from "lucide-react";
import ThemeToggle from "../ThemeToggle.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { getTeam } from "../../api/team.js";

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [team, setTeam] = useState(null);
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    getTeam().then(setTeam);
  }, []);

  const copyCode = async () => {
    await navigator.clipboard.writeText(team.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-3 dark:border-slate-800 dark:bg-slate-900">
      {/* Left: team name + member count */}
      <div className="min-w-0">
        {team ? (
          <>
            <h1 className="truncate text-lg font-semibold">{team.name}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {team.memberCount} members
            </p>
          </>
        ) : (
          // Loading skeleton
          <div className="space-y-2">
            <div className="h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-3 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        )}
      </div>

      {/* Right: invite code, theme, bell, profile */}
      <div className="flex items-center gap-3">
        {team && (
          <button
            type="button"
            onClick={copyCode}
            className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:hover:bg-slate-800"
            title="Copy invite code"
          >
            {team.inviteCode}
            {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
          </button>
        )}

        <ThemeToggle />

        <button
          type="button"
          aria-label="Notifications"
          className="rounded-full border border-slate-300 p-2 text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Bell size={20} />
        </button>

        {/* Profile menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Profile menu"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            {user.name.charAt(0).toUpperCase()}
          </button>

          {menuOpen && (
            <>
              {/* Click outside to close */}
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-56 rounded-lg border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                <div className="px-3 py-2">
                  <p className="font-medium">{user.name}</p>
                  {user.email && (
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {user.email}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-slate-100 dark:text-red-400 dark:hover:bg-slate-700"
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}