import Panel, { EmptyNote, ErrorNote, ListSkeleton } from "./Panel.jsx";
import useAsync from "../../hooks/useAsync.js";
import { getActivityFeed } from "../../api/stats.js";
import { timeAgo } from "../../utils/time.js";

const TYPE_LABEL = {
  potd: "POTD",
  doubt: "Doubt",
  contest: "Contest",
  badge: "Badge",
  streak: "Streak",
  meeting: "Meeting",
  join: "Team",
};

// Group by calendar day: 0 = today, 1 = yesterday, and so on
function dayIndex(minutesAgo) {
  const now = new Date();
  const sinceMidnight = now.getHours() * 60 + now.getMinutes();
  if (minutesAgo <= sinceMidnight) return 0;
  return 1 + Math.floor((minutesAgo - sinceMidnight - 1) / 1440);
}

const dayLabel = (i) => (i === 0 ? "Today" : i === 1 ? "Yesterday" : `${i} days ago`);

export default function ActivityFeed() {
  const { data, error, reload } = useAsync(getActivityFeed, []);

  let body;
  if (error) {
    body = <ErrorNote message={error} onRetry={reload} />;
  } else if (!data) {
    body = <ListSkeleton rows={6} />;
  } else if (data.length === 0) {
    body = <EmptyNote>Nothing has happened yet.</EmptyNote>;
  } else {
    const groups = [];
    data.forEach((item) => {
      const i = dayIndex(item.minutesAgo);
      const last = groups[groups.length - 1];
      if (last && last.day === i) last.items.push(item);
      else groups.push({ day: i, items: [item] });
    });

    body = (
      <div>
        {groups.map((g) => (
          <div key={g.day} className="mt-5 first:mt-0">
            <p className="text-sm font-semibold">{dayLabel(g.day)}</p>
            <ul className="mt-1 divide-y divide-slate-200 dark:divide-slate-800">
              {g.items.map((item) => (
                <li
                  key={item.id}
                  className="grid grid-cols-[4.5rem_4.5rem_1fr] items-baseline gap-3 py-2.5 text-sm"
                >
                  <span className="num text-xs text-slate-500 dark:text-slate-400">
                    {timeAgo(item.minutesAgo)}
                  </span>
                  <span className="text-xs font-medium text-indigo-700">
                    {TYPE_LABEL[item.type] ?? "Update"}
                  </span>
                  <p className="min-w-0">
                    <span className="font-medium">{item.actor}</span> {item.action}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  return (
    <Panel title="Recent activity" className="h-full">
      {body}
    </Panel>
  );
}