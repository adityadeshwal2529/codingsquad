import Skeleton from "../Skeleton.jsx";

// A section, not a card: no background, no shadow, just a hairline on top
export default function Panel({ title, subtitle, action, className = "", children }) {
  return (
    <section
      className={`min-w-0 border-t border-slate-200 pt-4 dark:border-slate-800 ${className}`}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{title}</h3>
          {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function ErrorNote({ message, onRetry }) {
  return (
    <div className="rounded-md border border-red-300 p-4 text-sm text-red-700 dark:border-red-900 dark:text-red-300">
      <p>{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 rounded-md border border-red-400 px-3 py-1 text-xs font-medium hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950"
      >
        Retry
      </button>
    </div>
  );
}

// Shown when some members are left out of a chart because of privacy or sync problems
export function HiddenNote({ count }) {
  if (!count) return null;
  return (
    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
      {count} {count === 1 ? "member is" : "members are"} not shown (private stats or profile
      issue).
    </p>
  );
}

export function EmptyNote({ children }) {
  return <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">{children}</p>;
}

export function ListSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-3 w-12 rounded" />
          <Skeleton className="h-3 flex-1 rounded" />
        </div>
      ))}
    </div>
  );
}