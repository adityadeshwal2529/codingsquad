import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ACCENT, MEMBER_COLORS, MUTED, displayName } from '../../utils/leaderboardUtils';
import AsyncBlock from './AsyncBlock';
import ChartSection from './ChartSection';
import ChartTooltip from './ChartTooltip';
import MemberLineChart from './MemberLineChart';

const tick = { fontSize: 12, fill: 'currentColor' };

function SolvedVsAsked({ rows }) {
  const data = rows.map((r) => ({
    name: displayName(r),
    Solved: r.solved,
    Asked: r.asked,
  }));

  return (
    <div className="text-slate-500 dark:text-slate-400">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barGap={4}>
          <CartesianGrid stroke="currentColor" strokeOpacity={0.12} vertical={false} />
          <XAxis dataKey="name" tick={tick} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} width={36} />
          <Tooltip cursor={{ fill: 'currentColor', fillOpacity: 0.06 }} content={<ChartTooltip />} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="Solved" fill={ACCENT} radius={[4, 4, 0, 0]} />
          <Bar dataKey="Asked" fill={MUTED} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function TopicDonut({ topics }) {
  if (!topics.length) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">No doubts match these filters.</p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-8">
      <div className="h-64 w-64 text-slate-500">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={topics}
              dataKey="count"
              nameKey="topic"
              innerRadius={62}
              outerRadius={104}
              paddingAngle={2}
              stroke="none"
            >
              {topics.map((t, i) => (
                <Cell key={t.topic} fill={MEMBER_COLORS[i % MEMBER_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm text-slate-700 dark:text-slate-300">
        {topics.map((t, i) => (
          <li key={t.topic} className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ background: MEMBER_COLORS[i % MEMBER_COLORS.length] }}
            />
            <span>{t.topic}</span>
            <span className="ml-auto tabular-nums text-slate-500 dark:text-slate-400">{t.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function DoubtsView({ board, members }) {
  return (
    <div className="divide-y divide-slate-200 dark:divide-slate-800">
      <ChartSection title="Doubts solved vs asked" note="Members are ordered by doubts solved.">
        <AsyncBlock state={board} height={300}>
          {(d) => <SolvedVsAsked rows={d.rows} />}
        </AsyncBlock>
      </ChartSection>

      <ChartSection title="Doubts by topic" note="Which topics the team asks about most.">
        <AsyncBlock state={board} height={260}>
          {(d) => <TopicDonut topics={d.topics} />}
        </AsyncBlock>
      </ChartSection>

      <ChartSection title="Doubts solved per week" note="Last 8 weeks, one line per member.">
        <AsyncBlock state={board} height={300}>
          {(d) => <MemberLineChart data={d.trend.points} members={members} />}
        </AsyncBlock>
      </ChartSection>
    </div>
  );
}