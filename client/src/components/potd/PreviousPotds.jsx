import { STATUS_META, TONE_CLASSES, DIFFICULTY_CLASSES, formatDay } from "../../utils/potdHelpers";

export default function PreviousPotds({ items }) {
  return (
   <section>
      <div className="border-b border-zinc-200 pb-3 dark:border-zinc-800">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Previous POTDs</h3>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Missed one? Solve it later on LeetCode.</p>
      </div>

      <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {items.map((p) => {
          const meta = p.myStatus ? STATUS_META[p.myStatus] : null;
          return (
            <li key={p.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block truncate text-sm font-medium text-zinc-900 hover:underline dark:text-zinc-50"
                >
                  {p.title}
                </a>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {formatDay(p.date)} ,{" "}
                  <span className={DIFFICULTY_CLASSES[p.difficulty]}>{p.difficulty}</span>
                </p>
              </div>
              <span
                className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                  meta ? TONE_CLASSES[meta.tone] : TONE_CLASSES.muted
                }`}
              >
                {meta ? meta.short : "Missed"}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}