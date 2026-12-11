import { shortWeekday } from "../../utils/potdHelpers";

const DOT_CLASSES = {
  done: "bg-emerald-500 text-white",
  attempted: "bg-amber-400 text-zinc-900",
  missed: "bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
  pending: "border-2 border-dashed border-zinc-400 text-zinc-500 dark:border-zinc-600 dark:text-zinc-400",
};

const DOT_LABELS = {
  done: "solved",
  attempted: "attempted",
  missed: "missed",
  pending: "pending",
};

export default function StreakCard({ streak }) {
  return (
    <section>
      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Streaks</h3>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <p className="text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
            {streak.personalStreak}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Your POTD streak</p>
        </div>
        <div>
          <p className="text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
            {streak.teamStreak}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Team streak</p>
        </div>
      </div>

      <p className="mt-4 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        Last 7 days
      </p>
      <ul className="mt-2 flex justify-between">
        {streak.dots.map((d) => (
          <li key={d.date} className="flex flex-col items-center gap-1">
            <span
              title={`${d.date}: ${DOT_LABELS[d.state]}`}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-medium ${DOT_CLASSES[d.state]}`}
            >
              {shortWeekday(d.date)}
            </span>
            <span className="sr-only">{DOT_LABELS[d.state]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}