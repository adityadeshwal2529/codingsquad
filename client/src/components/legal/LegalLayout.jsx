import { Link, NavLink } from "react-router-dom";
import { APP_NAME, LEGAL_LAST_UPDATED } from "../../utils/legalInfo";

export function LegalSection({ heading, children }) {
  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{heading}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-slate-700 dark:text-slate-300">
        {children}
      </div>
    </section>
  );
}

const linkClass = ({ isActive }) =>
  `text-sm ${
    isActive
      ? "font-medium text-indigo-600"
      : "text-slate-600 hover:text-indigo-700 dark:text-slate-400"
  }`;

export default function LegalLayout({ title, intro, children }) {
  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-semibold hover:text-indigo-700">
            {APP_NAME}
          </Link>
          <nav className="flex items-center gap-5" aria-label="Legal pages">
            <NavLink to="/terms" className={linkClass}>
              Terms
            </NavLink>
            <NavLink to="/privacy" className={linkClass}>
              Privacy
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: {LEGAL_LAST_UPDATED}</p>
        {intro && (
          <p className="mt-6 leading-relaxed text-slate-700 dark:text-slate-300">{intro}</p>
        )}
        {children}
      </main>
    </div>
  );
}