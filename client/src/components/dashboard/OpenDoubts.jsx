import { Link } from "react-router-dom";
import Panel, { EmptyNote, ErrorNote, ListSkeleton } from "./Panel.jsx";
import useAsync from "../../hooks/useAsync.js";
import { getOpenDoubts } from "../../api/stats.js";
import { timeAgo } from "../../utils/time.js";

export default function OpenDoubts() {
  const { data, error, reload } = useAsync(getOpenDoubts, []);

  let body;
  if (error) {
    body = <ErrorNote message={error} onRetry={reload} />;
  } else if (!data) {
    body = <ListSkeleton rows={3} />;
  } else if (data.length === 0) {
    body = (
      <EmptyNote>
        No open doubts.{" "}
        <Link to="/doubts" className="text-indigo-700 underline">
          Ask the first one
        </Link>
      </EmptyNote>
    );
  } else {
    body = (
      <ul className="divide-y divide-slate-200 dark:divide-slate-800">
        {data.slice(0, 4).map((d) => (
          <li key={d.id} className="py-3 first:pt-0">
            <p className="line-clamp-2 text-sm font-medium">{d.title}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              {d.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-sm border border-slate-300 px-1.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {d.author}, {d.answers} {d.answers === 1 ? "answer" : "answers"},{" "}
                {timeAgo(d.minutesAgo)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Panel
      title="Open doubts"
      action={
        <Link to="/doubts" className="text-sm font-medium text-indigo-700 hover:underline">
          All doubts
        </Link>
      }
    >
      {body}
    </Panel>
  );
}