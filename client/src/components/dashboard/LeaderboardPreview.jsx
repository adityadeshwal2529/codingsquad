import { Link } from "react-router-dom";
import Panel, { EmptyNote, ErrorNote, ListSkeleton } from "./Panel.jsx";
import useAsync from "../../hooks/useAsync.js";
import { getLeaderboardPreview } from "../../api/stats.js";

export default function LeaderboardPreview() {
  const { data, error, reload } = useAsync(getLeaderboardPreview, []);

  let body;
  if (error) {
    body = <ErrorNote message={error} onRetry={reload} />;
  } else if (!data) {
    body = <ListSkeleton rows={3} />;
  } else if (data.top.length === 0) {
    body = <EmptyNote>No one is ranked this week yet.</EmptyNote>;
  } else {
    body = (
      <ul className="divide-y divide-slate-200 dark:divide-slate-800">
        {data.top.map((r) => (
          <li key={r.id} className="flex items-baseline gap-3 py-2.5 first:pt-0">
            <span className="num w-4 text-sm text-slate-500 dark:text-slate-400">{r.rank}</span>
            <p className="min-w-0 flex-1 truncate text-sm font-medium">
              {r.name}
              {r.isYou && (
                <span className="ml-2 rounded border border-indigo-600 px-1.5 py-0.5 text-xs font-medium text-indigo-700">
                  You
                </span>
              )}
            </p>
            <span className="num shrink-0 text-sm">{r.points} pts</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Panel
      title="Top 3 this week"
      subtitle="The week closes on Sunday night (IST)"
      action={
        <Link to="/leaderboard" className="text-sm font-medium text-indigo-700 hover:underline">
          Full leaderboard
        </Link>
      }
    >
      {body}
    </Panel>
  );
}