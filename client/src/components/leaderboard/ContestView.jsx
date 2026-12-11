import { Fragment } from 'react';
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ACCENT, ACCENT_SOFT, MUTED, displayName } from '../../utils/leaderboardUtils';
import AsyncBlock from './AsyncBlock';
import ChartSection from './ChartSection';
import ChartTooltip from './ChartTooltip';
import MemberLineChart from './MemberLineChart';

const tick = { fontSize: 12, fill: 'currentColor' };

function RankBars({ rows, maxScore }) {
  const data = rows.map((r) => ({
    label: `${r.teamRank}. ${displayName(r)}`,
    score: r.score,
    rankLabel: `Rank ${r.globalRank.toLocaleString('en-IN')}`,
    top: r.teamRank <= 3,
  }));

  return (
    <div className="text-slate-500 dark:text-slate-400">
      <ResponsiveContainer width="100%" height={data.length * 44 + 30}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 96, left: 0, bottom: 0 }}
          barCategoryGap={10}
        >
          <XAxis type="number" domain={[0, maxScore]} tick={tick} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="label"
            width={120}
            tick={{ fontSize: 13, fill: 'currentColor' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: 'currentColor', fillOpacity: 0.06 }}
            content={<ChartTooltip formatter={(v) => `${v} pts`} />}
          />
          <Bar dataKey="score" name="Score" radius={[0, 4, 4, 0]}>
            {data.map((d) => (
              <Cell key={d.label} fill={d.top ? ACCENT : MUTED} />
            ))}
            <LabelList dataKey="rankLabel" position="right" style={{ fontSize: 12, fill: 'currentColor' }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Question 1..4 side by side: a longer bar means a faster solve.
function QuestionGrid({ rows, points }) {
  const times = rows.flatMap((r) => r.questions.map((q) => q.time || 0));
  const maxTime = Math.max(1, ...times);
  const fastest = points.map((_, qi) => {
    const solvedTimes = rows
      .filter((r) => r.questions[qi].solved && r.questions[qi].time != null)
      .map((r) => r.questions[qi].time);
    return solvedTimes.length ? Math.min(...solvedTimes) : null;
  });

  return (
    <div className="overflow-x-auto">
      <div
        className="grid min-w-[600px] items-center gap-x-4 gap-y-2"
        style={{ gridTemplateColumns: `120px repeat(${points.length}, minmax(0, 1fr))` }}
      >
        <div />
        {points.map((p, i) => (
          <div key={p} className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Q{i + 1} <span className="font-normal text-slate-500 dark:text-slate-400">· {p} pts</span>
          </div>
        ))}

        {rows.map((r) => (
          <Fragment key={r.id}>
            <div className="truncate text-sm text-slate-700 dark:text-slate-300">{displayName(r)}</div>
            {r.questions.map((q, qi) => {
              if (!q.solved) {
                return (
                  <div
                    key={qi}
                    className="h-5 rounded border border-dashed border-slate-300 dark:border-slate-700"
                    title="Not solved"
                  />
                );
              }
              const pct = q.time == null ? 40 : 100 - (q.time / maxTime) * 65;
              const isFastest = q.time != null && q.time === fastest[qi];
              return (
                <div key={qi} className="flex items-center gap-2">
                  <div
                    className="h-5 rounded"
                    style={{
                      width: `calc((100% - 36px) * ${pct / 100})`,
                      background: isFastest ? ACCENT : ACCENT_SOFT,
                    }}
                  />
                  <span className="w-8 shrink-0 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {q.time == null ? '-' : `${q.time}m`}
                  </span>
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

export default function ContestView({ board, trend, members }) {
  return (
    <div className="divide-y divide-slate-200 dark:divide-slate-800">
      <ChartSection
        title="Contest ranking"
        note={
          board.data
            ? `${board.data.contest.name}. Bar = contest score, label = LeetCode rank. Top 3 highlighted.`
            : undefined
        }
      >
        <AsyncBlock state={board} height={320}>
          {(d) => (
            <>
              <RankBars rows={d.rows} maxScore={d.points.reduce((s, p) => s + p, 0)} />
              {d.absent.length > 0 && (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  Did not take part: {d.absent.join(', ')}
                </p>
              )}
            </>
          )}
        </AsyncBlock>
      </ChartSection>

      <ChartSection
        title="Question by question"
        note="Longer bar = faster solve, darkest bar = fastest, dashed = not solved. Self-reported in post-mortems."
      >
        <AsyncBlock state={board} height={260}>
          {(d) => <QuestionGrid rows={d.rows} points={d.points} />}
        </AsyncBlock>
      </ChartSection>

      <ChartSection title="Rank over recent contests" note="Team rank in each of the last 8 contests. Gaps mean the member skipped that contest.">
        <AsyncBlock state={trend} height={300}>
          {(d) => <MemberLineChart data={d.points} members={members} reversed />}
        </AsyncBlock>
      </ChartSection>
    </div>
  );
}
