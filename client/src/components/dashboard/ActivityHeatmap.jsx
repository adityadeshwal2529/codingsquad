import { useState } from "react";
import Panel, { EmptyNote, ErrorNote, HiddenNote } from "./Panel.jsx";
import Skeleton from "../Skeleton.jsx";
import useAsync from "../../hooks/useAsync.js";
import { getHeatmap } from "../../api/stats.js";
import { weekday } from "../../api/_mock.js";

const CELL = 16;
const GAP = 3;
const STEP = CELL + GAP;

// Full class names so Tailwind can see them
const LEVELS = [
  "bg-slate-200 dark:bg-slate-800",
  "bg-indigo-200 dark:bg-indigo-900",
  "bg-indigo-300 dark:bg-indigo-800",
  "bg-indigo-500 dark:bg-indigo-700",
  "bg-indigo-700 dark:bg-indigo-500",
];

const monthName = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });

const longDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export default function ActivityHeatmap() {
  const [who, setWho] = useState("team");
  const { data, error, reload } = useAsync(getHeatmap, []);

  let body;
  if (error) {
    body = <ErrorNote message={error} onRetry={reload} />;
  } else if (!data) {
    body = <Skeleton className="h-36 w-full rounded-md" />;
  } else if (data.members.length === 0) {
    body = <EmptyNote>No activity to show yet.</EmptyNote>;
  } else {
    const counts =
      who === "team"
        ? data.dates.map((_, i) => data.members.reduce((sum, m) => sum + m.counts[i], 0))
        : data.members.find((m) => m.id === who)?.counts ?? [];
    const max = Math.max(1, ...counts);
    const level = (c) => (c === 0 ? 0 : Math.min(4, Math.ceil((c / max) * 4)));

    // Weeks run Monday to Sunday, so pad the first column
    const offset = (weekday(data.dates[0]) + 6) % 7;
    const cells = [
      ...Array(offset).fill(null),
      ...data.dates.map((date, i) => ({ date, count: counts[i] ?? 0 })),
    ];
    const columns = Math.ceil(cells.length / 7);

    // Month labels above the columns
    const labels = [];
    let prevMonth = null;
    for (let c = 0; c < columns; c++) {
      const first = cells.slice(c * 7, c * 7 + 7).find(Boolean);
      if (!first) continue;
      const month = first.date.slice(5, 7);
      if (month !== prevMonth) {
        labels.push({ col: c, text: monthName(first.date) });
        prevMonth = month;
      }
    }
    // Drop the first label if the next one is too close
    if (labels.length > 1 && labels[1].col - labels[0].col < 3) labels.shift();

    body = (
      <>
        <div className="overflow-x-auto pb-1">
          <div className="inline-block">
            <div className="relative ml-8 h-4">
              {labels.map((l) => (
                <span
                  key={l.col}
                  className="num absolute text-xs text-slate-500 dark:text-slate-400"
                  style={{ left: l.col * STEP }}
                >
                  {l.text}
                </span>
              ))}
            </div>

            <div className="mt-1 flex">
              <div
                className="num mr-2 grid w-6 text-xs text-slate-500 dark:text-slate-400"
                style={{ gridTemplateRows: `repeat(7, ${CELL}px)`, rowGap: GAP }}
              >
                {["Mon", "", "Wed", "", "Fri", "", ""].map((d, i) => (
                  <span key={i} className="leading-4">
                    {d}
                  </span>
                ))}
              </div>

              <div
                className="grid"
                style={{
                  gridAutoFlow: "column",
                  gridTemplateRows: `repeat(7, ${CELL}px)`,
                  gridAutoColumns: `${CELL}px`,
                  gap: GAP,
                }}
              >
                {cells.map((cell, i) =>
                  cell ? (
                    <div
                      key={cell.date}
                      title={`${cell.count} ${cell.count === 1 ? "problem" : "problems"} on ${longDate(cell.date)}`}
                      className={`rounded-[2px] ${LEVELS[level(cell.count)]}`}
                    />
                  ) : (
                    <div key={`blank-${i}`} />
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          Fewer
          {LEVELS.map((cls) => (
            <span key={cls} className={`h-3 w-3 rounded-[2px] ${cls}`} />
          ))}
          More
        </div>
        <HiddenNote count={data.hiddenCount} />
      </>
    );
  }

  const total = data
    ? who === "team"
      ? data.members.reduce((s, m) => s + m.counts.reduce((a, b) => a + b, 0), 0)
      : data.members.find((m) => m.id === who)?.counts.reduce((a, b) => a + b, 0) ?? 0
    : null;

  const picker = data && data.members.length > 0 && (
    <select
      aria-label="Show activity for"
      value={who}
      onChange={(e) => setWho(e.target.value)}
      className="rounded-md border border-slate-300 bg-transparent px-2 py-1 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700"
    >
      <option value="team">Whole team</option>
      {data.members.map((m) => (
        <option key={m.id} value={m.id}>
          {m.isYou ? `${m.name} (You)` : m.name}
        </option>
      ))}
    </select>
  );

  return (
    <Panel
      title="Activity"
      subtitle={
        total === null
          ? "Problems solved over the last year"
          : `${total} problems solved in the last year`
      }
      action={picker}
    >
      {body}
    </Panel>
  );
}