import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Panel, { EmptyNote, ErrorNote, HiddenNote } from "./Panel.jsx";
import Skeleton from "../Skeleton.jsx";
import useAsync from "../../hooks/useAsync.js";
import useIsDark from "../../hooks/useIsDark.js";
import { chartTheme } from "../../utils/chartTheme.js";
import { getRatingHistory } from "../../api/stats.js";

const RANGES = [
  ["1m", "1 month"],
  ["3m", "3 months"],
  ["all", "All time"],
];

// Muted colors that work on the warm background. "You" always uses the accent green.
const YOU = { light: "#0f7b4f", dark: "#4cc38a" };
const PALETTE = {
  light: ["#1a1a17", "#b7791f", "#b4432f", "#4a6fa5", "#7a5c8a", "#8a6d3b", "#3f7f8c", "#9c4f6b"],
  dark: ["#ecebe4", "#d9a441", "#e0775f", "#7fa3d6", "#b79bd0", "#c9a66b", "#6fc1cf", "#d98aa6"],
};
const MONO = "JetBrains Mono, ui-monospace, monospace";

export default function RatingChart() {
  const [range, setRange] = useState("3m");
  const [off, setOff] = useState([]); // line keys the user switched off
  const dark = useIsDark();
  const t = chartTheme(dark);
  const mode = dark ? "dark" : "light";
  const { data, error, loading, reload } = useAsync(() => getRatingHistory(range), [range]);

  const tabs = (
    <div className="flex gap-1" role="tablist">
      {RANGES.map(([key, label]) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={range === key}
          onClick={() => setRange(key)}
          className={`rounded-full px-3 py-1 text-xs transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            range === key
              ? "bg-indigo-50 font-semibold text-indigo-700"
              : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );

  // Give every member a color, "You" is always the accent
  const colors = {};
  let next = 0;
  data?.series.forEach((s) => {
    colors[s.key] = s.isYou ? YOU[mode] : PALETTE[mode][next++ % PALETTE[mode].length];
  });

  const toggle = (key) =>
    setOff((o) => (o.includes(key) ? o.filter((k) => k !== key) : [...o, key]));

  let body;
  if (error) {
    body = <ErrorNote message={error} onRetry={reload} />;
  } else if (!data) {
    body = <Skeleton className="h-96 w-full rounded-md" />;
  } else if (data.series.length === 0) {
    body = <EmptyNote>No rating data to show yet.</EmptyNote>;
  } else {
    body = (
      <>
        <div className={`h-96 transition-opacity ${loading ? "opacity-50" : ""}`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.points} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={t.grid} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: t.axis, fontSize: 12, fontFamily: MONO }}
                stroke={t.grid}
                interval="preserveStartEnd"
                minTickGap={24}
              />
              <YAxis
                tick={{ fill: t.axis, fontSize: 12, fontFamily: MONO }}
                stroke={t.grid}
                domain={["dataMin - 50", "dataMax + 50"]}
                allowDecimals={false}
                width={52}
              />
              <Tooltip
                contentStyle={{
                  background: t.tipBg,
                  border: `1px solid ${t.grid}`,
                  borderRadius: 4,
                  color: t.tipText,
                  fontFamily: MONO,
                  fontSize: 12,
                }}
                labelStyle={{ color: t.axis }}
              />
              {/* Ratings only change after a contest, so lines are steps with a dot per contest */}
              {data.series
                .filter((s) => !off.includes(s.key))
                .map((s) => (
                  <Line
                    key={s.key}
                    type="stepAfter"
                    dataKey={s.key}
                    name={s.name}
                    stroke={colors[s.key]}
                    strokeWidth={s.isYou ? 3 : 2}
                    dot={{ r: 2.5, fill: colors[s.key], strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Legend: click a name to show or hide its line */}
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {data.series.map((s) => (
            <button
              key={s.key}
              type="button"
              aria-pressed={!off.includes(s.key)}
              onClick={() => toggle(s.key)}
              className={`flex items-center gap-2 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                off.includes(s.key) ? "opacity-40" : ""
              }`}
            >
              <span className="h-0.5 w-4" style={{ background: colors[s.key] }} />
              {s.isYou ? "You" : s.name.split(" ")[0]}
            </button>
          ))}
        </div>
        <HiddenNote count={data.hiddenCount} />
      </>
    );
  }

  return (
    <Panel
      title="Rating comparison"
      subtitle="LeetCode contest rating after each weekly contest"
      action={tabs}
      className="h-full"
    >
      {body}
    </Panel>
  );
}