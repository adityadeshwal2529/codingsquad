export default function SectionSkeleton({ rows = 4 }) {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="mb-3 h-6 w-48 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="mb-8 h-4 w-72 rounded bg-slate-200 dark:bg-slate-800" />
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="border-b border-slate-200 py-5 dark:border-slate-800"
        >
          <div className="mb-2 h-4 w-2/5 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-3/5 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
}