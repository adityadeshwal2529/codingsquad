export default function LinkedDoubts({ groups, onSelect }) {
  return (
    <section>
      <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Linked doubts</h2>
      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
        3 or more doubts on the same problem or topic
      </p>
      {groups.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">Nothing grouped yet.</p>
      ) : (
        <ul className="mt-2 divide-y divide-zinc-200 dark:divide-zinc-800">
          {groups.map((g) => (
            <li key={g.key}>
              <button
                type="button"
                onClick={() => onSelect(g)}
                className="flex w-full items-center justify-between gap-3 py-2.5 text-left text-sm hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 dark:hover:text-blue-400"
              >
                <span className="min-w-0 truncate text-zinc-800 dark:text-zinc-200">
                  {g.label}
                  <span className="ml-2 text-xs text-zinc-400">{g.kind === 'problem' ? 'problem' : 'topic'}</span>
                </span>
                <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">{g.doubts.length} doubts</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}