import { displayName, getPodium } from '../../utils/leaderboardUtils';
import Podium from './Podium';

const TITLES = {
  contest: 'Top 3 in this contest',
  questions: 'Top 3 by questions solved',
  doubts: 'Top 3 by doubts solved',
};

function Skeleton({ className }) {
  return <div className={`animate-pulse rounded bg-slate-100 dark:bg-slate-800 ${className}`} />;
}

// Diverging bars: right of the centre line = rank went up, left = rank went down.
function RankChangeBars({ list }) {
  const maxAbs = Math.max(1, ...list.map((m) => Math.abs(m.change)));

  return (
    <ul className="mt-3 space-y-2">
      {list.map((m) => {
        const w = (Math.abs(m.change) / maxAbs) * 50;
        const up = m.change > 0;
        return (
          <li key={m.id} className="flex items-center gap-3 text-sm">
            <span className="w-24 shrink-0 truncate text-slate-700 dark:text-slate-300">
              {displayName(m)}
            </span>
            <div className="relative h-3 flex-1">
              <span className="absolute inset-y-0 left-1/2 w-px bg-slate-300 dark:bg-slate-600" />
              {m.change !== 0 && (
                <span
                  className="absolute inset-y-0 rounded-sm"
                  style={{
                    left: up ? '50%' : `${50 - w}%`,
                    width: `${w}%`,
                    background: up ? '#0d9488' : '#e11d48',
                  }}
                />
              )}
            </div>
            <span className="w-7 shrink-0 text-right text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {m.change > 0 ? `+${m.change}` : m.change}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default function SidePanel({ tab, tabData, highlights }) {
  const items = getPodium(tab, tabData);
  const hl = highlights.data;

  return (
    <aside className="self-start rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-24">
      <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{TITLES[tab]}</h2>
      <div className="mt-4">
        {items.length ? <Podium items={items} /> : <Skeleton className="h-36" />}
      </div>

      <div className="my-5 border-t border-slate-200 dark:border-slate-800" />

      <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Most improved</h2>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Rank change vs last week</p>
      {hl ? <RankChangeBars list={hl.mostImproved} /> : <Skeleton className="mt-3 h-40" />}

      <div className="my-5 border-t border-slate-200 dark:border-slate-800" />

      <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Awards</h2>
      {hl ? (
        <ul className="mt-3 space-y-3">
          {hl.awards.map((a) => (
            <li key={a.title}>
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {a.title}
              </p>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {displayName(a)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{a.detail}</p>
            </li>
          ))}
        </ul>
      ) : (
        <Skeleton className="mt-3 h-28" />
      )}
    </aside>
  );
}