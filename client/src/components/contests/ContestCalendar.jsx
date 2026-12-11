import { btn, card, muted, statBox } from "./ui";
import { pad } from "../../utils/contestTime";

export default function ContestCalendar({ month, today, selDay, byDay, stats, onShift, onSelect }) {
  const first = new Date(Date.UTC(month.y, month.m, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(month.y, month.m + 1, 0)).getUTCDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const label = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    Date.UTC(month.y, month.m, 1)
  );

  return (
    <section className={card} aria-label="Calendar">
      <div className="flex items-center justify-between">
        <h2 className="font-medium">{label}</h2>
        <div className="flex gap-1">
          <button className={btn} aria-label="Previous month" onClick={() => onShift(-1)}>
            Prev
          </button>
          <button className={btn} aria-label="Next month" onClick={() => onShift(1)}>
            Next
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className={muted}>
            {d}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const key = `${month.y}-${pad(month.m + 1)}-${pad(d)}`;
          const has = !!byDay[key];
          const selected = key === selDay;
          return (
            <button
              key={i}
              disabled={!has}
              onClick={() => onSelect(key)}
              className={`relative rounded-md py-1.5 ${
                selected
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : has
                  ? "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  : "cursor-default text-zinc-400"
              } ${key === today && !selected ? "ring-1 ring-zinc-400" : ""}`}
            >
              {d}
              {has && !selected && (
                <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-zinc-900 dark:bg-zinc-100" />
              )}
            </button>
          );
        })}
      </div>

      {stats && (
        <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
          <div className={statBox}>
            <p className="font-medium">{stats.count}</p>
            <p className={`text-xs ${muted}`}>Contests given</p>
          </div>
          <div className={statBox}>
            <p className="font-medium">{stats.best.toLocaleString()}</p>
            <p className={`text-xs ${muted}`}>Best rank</p>
          </div>
          <div className={statBox}>
            <p className="font-medium">{stats.avg.toLocaleString()}</p>
            <p className={`text-xs ${muted}`}>Average rank</p>
          </div>
        </div>
      )}
    </section>
  );
}