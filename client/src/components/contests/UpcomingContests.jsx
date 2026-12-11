import Avatar from "./Avatar";
import { btn, btnOn, muted } from "./ui";
import { DAY, dayKey, fmtCountdown, fmtDate, fmtTime } from "../../utils/contestTime";

export default function UpcomingContests({ contests, now, members, meId, rsvps, onRsvp }) {
  const me = members.find((m) => m.id === meId);

  const groupOf = (c) => {
    if (c.start <= now) return "Live now";
    if (dayKey(c.start) === dayKey(now)) return "Today";
    return c.start - now < 7 * DAY ? "This week" : "Later";
  };

  return (
    <section aria-label="Upcoming contests">
      <h2 className="mb-1 text-lg font-medium">Upcoming</h2>

      {contests.length === 0 && (
        <div className="py-8">
          <p className="font-medium">No upcoming contests</p>
          <p className={`text-sm ${muted}`}>New contests show up here as soon as LeetCode lists them.</p>
        </div>
      )}

      {contests.map((c, i) => {
        const group = groupOf(c);
        const showGroup = i === 0 || groupOf(contests[i - 1]) !== group;
        const going = c.going.map((id) => members.find((m) => m.id === id)).filter(Boolean);
        const mine = !!rsvps[c.id];

        return (
          <div key={c.id}>
            {showGroup && <p className={`pt-4 text-xs ${muted}`}>{group}</p>}
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200 py-3 dark:border-zinc-800">
              <div className="min-w-0">
                <p className="font-medium">{c.name}</p>
                <p className={`text-sm ${muted}`}>
                  {fmtDate(c.start)}, {fmtTime(c.start)} to {fmtTime(c.end)}
                  {i === 0 && c.start > now && (
                    <span className="text-zinc-900 dark:text-zinc-100"> · starts in {fmtCountdown(c.start - now)}</span>
                  )}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="flex">
                    {going.map((m) => (
                      <Avatar key={m.id} member={m} stack />
                    ))}
                    {mine && me && <Avatar member={me} stack />}
                  </span>
                  <span className={`text-sm ${muted}`}>{going.length + (mine ? 1 : 0)} going</span>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <button className={`min-w-28 ${mine ? btnOn : btn}`} onClick={() => onRsvp(c.id, !mine)}>
                  {mine ? "Going" : "I'm coming"}
                </button>
                <a
                  className={`text-xs underline ${muted}`}
                  href="https://leetcode.com/contest/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open on LeetCode
                </a>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}