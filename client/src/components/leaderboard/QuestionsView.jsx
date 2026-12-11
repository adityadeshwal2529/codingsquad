import { Fragment } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ACCENT, DIFF_COLORS, MUTED, displayName } from '../../utils/leaderboardUtils';
import AsyncBlock from './AsyncBlock';
import ChartSection from './ChartSection';
import ChartTooltip from './ChartTooltip';

const tick = { fontSize: 12, fill: 'currentColor' };

function StackedBars({ rows }) {
  const data = rows.map((r) => ({
    label: `${r.rank}. ${displayName(r)}`,
    Easy: r.easy,
    Medium: r.medium,
    Hard: r.hard,
  }));

  return (
    <div className="text-slate-500 dark:text-slate-400">
      <ResponsiveContainer width="100%" height={data.length * 44 + 60}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }} barCategoryGap={10}>
          <XAxis type="number" allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="label"
            width={120}
            tick={{ fontSize: 13, fill: 'currentColor' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip cursor={{ fill: 'currentColor', fillOpacity: 0.06 }} content={<ChartTooltip />} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="Easy" stackId="q" fill={DIFF_COLORS.easy} />
          <Bar dataKey="Medium" stackId="q" fill={DIFF_COLORS.medium} />
          <Bar dataKey="Hard" stackId="q" fill={DIFF_COLORS.hard} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function WeeklyBars({ weekly }) {
  const data = weekly.map((w) => ({
    name: displayName(w),
    'Last week': w.lastWeek,
    'This week': w.thisWeek,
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
          <Bar dataKey="Last week" fill={MUTED} radius={[4, 4, 0, 0]} />
          <Bar dataKey="This week" fill={ACCENT} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Member x topic grid. A darker cell means more problems solved in that topic.
function TopicHeat({ heat, topic }) {
  const dim = topic && topic !== 'All';

  return (
    <div className="overflow-x-auto">
      <div
        className="grid min-w-[640px] gap-1"
        style={{ gridTemplateColumns: `120px repeat(${heat.topics.length}, minmax(0, 1fr))` }}
      >
        <div />
        {heat.topics.map((t) => (
          <div
            key={t}
            title={t}
            className="truncate text-center text-[11px] text-slate-500 dark:text-slate-400"
            style={{ opacity: dim && t !== topic ? 0.3 : 1 }}
          >
            {t}
          </div>
        ))}

        {heat.cells.map((row) => (
          <Fragment key={row.id}>
            <div className="truncate pr-2 text-sm text-slate-700 dark:text-slate-300">{displayName(row)}</div>
            {heat.topics.map((t) => {
              const n = row.counts[t];
              const a = 0.15 + 0.85 * (n / heat.max);
              return (
                <div
                  key={t}
                  title={`${row.name}: ${n} in ${t}`}
                  className="flex h-8 items-center justify-center rounded text-[11px] tabular-nums text-slate-700 dark:text-slate-200"
                  style={{
                    background: n === 0 ? 'rgba(148, 163, 184, 0.12)' : `rgba(5, 150, 105, ${a})`,
                    color: a > 0.5 && n > 0 ? '#fff' : undefined,
                    opacity: dim && t !== topic ? 0.25 : 1,
                  }}
                >
                  {n || ''}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

export default function QuestionsView({ board, topic }) {
  const jump = (weekly) => {
    const best = weekly.reduce((a, b) => (b.delta > a.delta ? b : a));
    return best.delta > 0 ? `Biggest jump: ${best.name} (+${best.delta} vs last week)` : undefined;
  };

  return (
    <div className="divide-y divide-slate-200 dark:divide-slate-800">
      <ChartSection title="Questions solved" note="Easy, medium and hard stacked per member. Ranked by total.">
        <AsyncBlock state={board} height={360}>
          {(d) => <StackedBars rows={d.rows} />}
        </AsyncBlock>
      </ChartSection>

      <ChartSection
        title="This week vs last week"
        note={board.data ? jump(board.data.weekly) : undefined}
      >
        <AsyncBlock state={board} height={300}>
          {(d) => <WeeklyBars weekly={d.weekly} />}
        </AsyncBlock>
      </ChartSection>

      <ChartSection title="Topic coverage" note="Darker cell = more problems solved in that topic.">
        <AsyncBlock state={board} height={300}>
          {(d) => <TopicHeat heat={d.heat} topic={topic} />}
        </AsyncBlock>
      </ChartSection>
    </div>
  );
}
