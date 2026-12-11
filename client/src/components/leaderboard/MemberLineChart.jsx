import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CURRENT_USER_ID, displayName, memberColor } from '../../utils/leaderboardUtils';
import ChartTooltip from './ChartTooltip';

// One line per member. `reversed` is for ranks (1 at the top).
// `highlightIds` get thick lines, the rest fade. Defaults to the logged-in user.
export default function MemberLineChart({
  data,
  members,
  reversed = false,
  height = 300,
  highlightIds,
}) {
  const highlighted = new Set(highlightIds?.length ? highlightIds : [CURRENT_USER_ID]);
  const ticks = reversed ? members.map((_, i) => i + 1) : undefined;
  const tick = { fontSize: 12, fill: 'currentColor' };

  return (
    <div className="text-slate-500 dark:text-slate-400">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
          <CartesianGrid stroke="currentColor" strokeOpacity={0.12} vertical={false} />
          <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
          <YAxis
            reversed={reversed}
            domain={reversed ? [1, Math.max(2, members.length)] : [0, 'auto']}
            ticks={ticks}
            allowDecimals={false}
            tick={tick}
            axisLine={false}
            tickLine={false}
            width={36}
          />
          <Tooltip
            content={<ChartTooltip formatter={(v) => (reversed ? `Rank ${v}` : v)} />}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          {members.map((m) => {
            const on = highlighted.has(m.id);
            return (
              <Line
                key={m.id}
                type="monotone"
                dataKey={m.id}
                name={displayName(m)}
                stroke={memberColor(members, m.id)}
                strokeWidth={on ? 3 : 1.5}
                strokeOpacity={on ? 1 : 0.35}
                dot={on ? { r: 3 } : false}
                connectNulls={false}
                isAnimationActive={false}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}