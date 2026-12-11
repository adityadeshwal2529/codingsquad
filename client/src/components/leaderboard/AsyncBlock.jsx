// Shows a skeleton while loading, an error with retry, or the content.
// While a refetch is running, the old content stays visible but dimmed.
export default function AsyncBlock({ state, height = 260, children }) {
  if (state.error) {
    return (
      <div
        className="flex flex-col items-start justify-center gap-2 rounded-md border border-dashed border-slate-300 px-4 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400"
        style={{ minHeight: height / 2 }}
      >
        <p>Could not load this section. {state.error}</p>
        <button
          type="button"
          onClick={state.reload}
          className="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!state.data) {
    return (
      <div
        className="animate-pulse rounded-md bg-slate-100 dark:bg-slate-800"
        style={{ height }}
        aria-busy="true"
      />
    );
  }

  return (
    <div className={state.loading ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
      {children(state.data)}
    </div>
  );
}