import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Trophy,
  CalendarCheck,
  MessageSquare,
  Video,
  BookOpen,
  Medal,
  Settings,
} from "lucide-react";
import Logo from "../Logo.jsx";

const ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/contests", label: "Contests", icon: Trophy },
  { to: "/potd", label: "POTD", icon: CalendarCheck },
  { to: "/doubts", label: "Doubts", icon: MessageSquare },
  { to: "/meetings", label: "Meetings", icon: Video },
  { to: "/revision", label: "Revision List", icon: BookOpen },
  { to: "/leaderboard", label: "Leaderboard", icon: Medal },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="sticky top-0 flex h-screen w-16 shrink-0 flex-col border-r border-slate-200 bg-white lg:w-60 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3 px-4 py-5">
        <Logo size={36} />
        <span className="hidden text-lg font-bold tracking-tight lg:inline">
          Coding Squad
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-2 py-2">
        {ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={label}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              }`
            }
          >
            <Icon size={20} className="shrink-0" />
            <span className="hidden lg:inline">{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}