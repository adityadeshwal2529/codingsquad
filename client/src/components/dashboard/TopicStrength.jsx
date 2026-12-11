import { useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import Panel, { EmptyNote, ErrorNote, HiddenNote } from "./Panel.jsx";
import Skeleton from "../Skeleton.jsx";
import useAsync from "../../hooks/useAsync.js";
import useIsDark from "../../hooks/useIsDark.js";
import { chartTheme } from "../../utils/chartTheme.js";
import { getTopicStrength } from "../../api/stats.js";

const MONO = "JetBrains Mono, ui-monospace, monospace";

export default function TopicStrength() {
  const [who, setWho] = useState("team");
  const dark = useIsDark();
  const t = chartTheme(dark);
  const accent = dark ? "#4cc38a" : "#0f7b4f";
  const { data, error, reload } = useAsync(getTopicStrength, []);

  let body;
  if (error) {
    body = <ErrorNote message={error} onRetry={reload} />;
  } else if (!data) {
    body = <Skeleton className="h-96 w-full rounded-md" />;
  } else if (data.members.length === 0) {
    body = <EmptyNote>No topic data to show yet.</EmptyNote>;
  } else {
    // Value for the chart, plus who solved the most of each topic (shown on hover)
    const chartData = data.topics.map((topic) => {
      const best = data.members.reduce((a, b) => (b.counts[topic] > a.counts[topic] ? b : a));
      return {
        topic,
        value:
          who === "team"
            ? data.members.reduce((sum, m) => sum + m.counts[topic], 0)
            : data.members.find((m) => m.id === who)?.counts[topic] ?? 0,
        bestName: best.isYou ? "You" : best.name.split(" ")[0],
        bestCount: best.counts[topic],
      };
    });

    body = (
      <>
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={chartData} outerRadius="75%">
              <PolarGrid stroke={t.grid} />
              <PolarAngleAxis
                dataKey="topic"
                tick={{ fill: t.axis, fontSize: 13, fontFamily: MONO }}
              />
              <PolarRadiusAxis tick={false} axisLine={false} />
              <Radar
                dataKey="value"
                name="Problems solved"
                stroke={accent}
                strokeWidth={2}
                fill={accent}
                fillOpacity={0.25}
                dot={{ r: 3, fill: accent, strokeWidth: 0 }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const p = payload[0].payload;
                  return (
                    <div
                      style={{
                        background: t.tipBg,
                        border: `1px solid ${t.grid}`,
                        borderRadius: 4,
                        color: t.tipText,
                        fontFamily: MONO,
                        fontSize: 12,
                        padding: "8px 10px",
                      }}
                    >
                      <div style={{ color: t.axis }}>{p.topic}</div>
                      <div>{p.value} solved</div>
                      <div style={{ color: t.axis }}>
                        Best: {p.bestName} ({p.bestCount})
                      </div>
                    </div>
                  );
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <HiddenNote count={data.hiddenCount} />
      </>
    );
  }

  const picker = data && data.members.length > 0 && (
    <select
      aria-label="Show topics for"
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
      title="Topic strength"
      subtitle="Problems solved per topic"
      action={picker}
      className="h-full"
    >
      {body}
    </Panel>
  );
}