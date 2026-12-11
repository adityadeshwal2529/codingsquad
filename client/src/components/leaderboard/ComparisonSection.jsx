import { useState } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { CURRENT_USER_ID, MUTED, displayName, memberColor } from '../../utils/leaderboardUtils';
import AsyncBlock from './AsyncBlock';
import ChartTooltip from './ChartTooltip';
import MemberLineChart from './MemberLineChart';

const MODES = [
  { id: 'me', label: 'Me vs team' },
  { id: 'pick', label: 'Pick members' },
  { id: 'team', label: 'Whole team' },
];
const MAX_PICKED = 3;
const AVG = 'Team average';

function RadarCompare({ comparison, members, selectedIds, showAverage }) {
  const { metrics, members: values } = comparison;

  // Each axis is scaled to the best value in the team (100).
  const radarData = metrics.map((mt) => {
    const max = Math.max(1, ...values.map((m) => m.values[mt.key]));
    const avg = values.reduce((s, m) => s + m.values[mt.key], 0) / values.length;
    const row = { axis: mt.label, [AVG]: Math.round((avg / max) * 100) };
    values.forEach((m) => {
      row[m.id] = Math.round((m.values[mt.key] / max) * 100);
    });
    return row;
  });

  return (
    <div className="text-slate-500 dark:text-slate-400">
      <ResponsiveContainer width="100%" height={340}>
        <RadarChart data={radarData} outerRadius="72%">
          <PolarGrid stroke="currentColor" strokeOpacity={0.2} />
          <PolarAngleAxis dataKey="axis" tick={{ fontSize: 12, fill: 'currentColor' }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          {showAverage && (
            <Radar
              name={AVG}
              dataKey={AVG}
              stroke={MUTED}
              strokeDasharray="4 4"
              fill={MUTED}
              fillOpacity={0.08}
              isAnimationActive={false}
            />
          )}
          {selectedIds.map((id) => {
            const m = members.find((x) => x.id === id);
            if (!m) return null;
            const color = memberColor(members, id);
            return (
              <Radar
                key={id}
                name={displayName(m)}
                dataKey={id}
                stroke={color}
                strokeWidth={id === CURRENT_USER_ID ? 3 : 2}
                fill={color}
                fillOpacity={selectedIds.length > 3 ? 0.04 : 0.15}
                isAnimationActive={false}
              />
            );
          })}
          <Tooltip content={<ChartTooltip formatter={(v) => `${v}% of team best`} />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function ComparisonSection({ members, comparison, rankHistory }) {
  const [mode, setMode] = useState('me');
  const [picked, setPicked] = useState([CURRENT_USER_ID]);

  const togglePick = (id) =>
    setPicked((p) => {
      if (p.includes(id)) return p.filter((x) => x !== id);
      return p.length >= MAX_PICKED ? p : [...p, id];
    });

  let selectedIds = [CURRENT_USER_ID];
  if (mode === 'pick') selectedIds = picked;
  if (mode === 'team') selectedIds = members.map((m) => m.id);

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Compare</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Radar axes are scaled to the best value in the team. Rank movement shows the last 8 weeks.
          </p>
        </div>

        <div className="inline-flex overflow-hidden rounded-md border border-slate-300 dark:border-slate-700">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-3.5 py-1.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 ${
                mode === m.id
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'pick' && (
        <div className="mb-5">
          <div className="flex flex-wrap gap-2">
            {members.map((m) => {
              const on = picked.includes(m.id);
              const locked = !on && picked.length >= MAX_PICKED;
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={locked}
                  onClick={() => togglePick(m.id)}
                  className={`flex items-center gap-2 rounded-full border px-3 py-1 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                    on
                      ? 'border-slate-900 text-slate-900 dark:border-slate-100 dark:text-slate-100'
                      : 'border-slate-300 text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:text-slate-400'
                  }`}
                >
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ background: memberColor(members, m.id) }}
                  />
                  {displayName(m)}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Pick up to {MAX_PICKED} members.</p>
        </div>
      )}

      {mode === 'pick' && picked.length === 0 ? (
        <p className="py-10 text-sm text-slate-500 dark:text-slate-400">
          Pick at least one member to compare.
        </p>
      ) : (
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 text-base font-semibold text-slate-900 dark:text-slate-100">Strength profile</h3>
            <AsyncBlock state={comparison} height={340}>
              {(d) => (
                <RadarCompare
                  comparison={d}
                  members={members}
                  selectedIds={selectedIds}
                  showAverage={mode !== 'team'}
                />
              )}
            </AsyncBlock>
          </div>

          <div>
            <h3 className="mb-2 text-base font-semibold text-slate-900 dark:text-slate-100">Rank movement</h3>
            <AsyncBlock state={rankHistory} height={340}>
              {(d) => (
                <MemberLineChart
                  data={d.points}
                  members={members}
                  reversed
                  height={340}
                  highlightIds={selectedIds}
                />
              )}
            </AsyncBlock>
          </div>
        </div>
      )}
    </section>
  );
}