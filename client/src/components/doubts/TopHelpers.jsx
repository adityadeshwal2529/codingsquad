export default function TopHelpers({ helpers, membersById, currentUserId }) {
  return (
    <section>
      <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Top solvers</h2>
      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">By accepted answers</p>
      {helpers.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">No answers yet.</p>
      ) : (
        <ol className="mt-2">
          {helpers.map((h, i) => {
            const name = h.userId === currentUserId ? 'You' : membersById[h.userId]?.name || 'Member';
            return (
              <li
                key={h.userId}
                className={`flex items-center justify-between gap-3 border-b border-zinc-200 py-3 dark:border-zinc-800 ${
                  i === 0 ? 'border-l-2 border-l-blue-600 pl-3' : ''
                }`}
              >
                <div className="min-w-0">
                  {i === 0 && (
                    <p className="text-[11px] font-medium uppercase tracking-wide text-blue-600 dark:text-blue-400">
                      Top solver
                    </p>
                  )}
                  <p className={`truncate text-sm ${i === 0 ? 'font-semibold' : ''} text-zinc-900 dark:text-zinc-100`}>
                    {i + 1}. {name}
                  </p>
                </div>
                <p className="shrink-0 text-right text-xs text-zinc-500 dark:text-zinc-400">
                  {h.accepted} accepted · {h.replies} replies
                </p>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}