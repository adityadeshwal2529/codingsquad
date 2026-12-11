import { CURRENT_USER_ID } from "../../api/potdApi";
import { STATUS_META, TONE_CLASSES, timeAgo } from "../../utils/potdHelpers";

function Avatar({ member }) {
  if (member.photoUrl) {
    return <img src={member.photoUrl} alt="" className="h-9 w-9 rounded-full object-cover" />;
  }
  return (
    <div
      aria-hidden="true"
      className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-200 text-sm font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-100"
    >
      {member.name.charAt(0)}
    </div>
  );
}

function StatusBadge({ row }) {
  if (row.member.onLeave) {
    return (
      <span className={`rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${TONE_CLASSES.muted}`}>
        On leave
      </span>
    );
  }
  if (!row.status) {
    return (
      <span className={`rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${TONE_CLASSES.muted}`}>
        Not yet
      </span>
    );
  }
  const meta = STATUS_META[row.status];
  return (
    <span className={`rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${TONE_CLASSES[meta.tone]}`}>
      {meta.short}
    </span>
  );
}

export default function MemberFeed({ feed }) {
  return (
    <section>
      <div className="border-b border-zinc-200 pb-3 dark:border-zinc-800">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Team activity</h3>
        {!feed.unlocked && (
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Approaches are hidden until you submit your own status.
          </p>
        )}
      </div>

      <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {feed.rows.map((row) => {
          const isMe = row.member.id === CURRENT_USER_ID;
          const showDetails = (feed.unlocked || isMe) && (row.approach || row.code);

          return (
            <li key={row.member.id} className="py-4">
              <div className="flex items-center gap-3">
                <Avatar member={row.member} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
                    {row.member.name}
                    {isMe && (
                      <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                        You
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {row.submittedAt ? timeAgo(row.submittedAt) : "No submission yet"}
                    {row.timeTaken ? ` , ${row.timeTaken}` : ""}
                  </p>
                </div>

                {row.hasApproach && (
                  <span className="hidden text-xs text-zinc-500 sm:inline dark:text-zinc-400">
                    Approach shared
                  </span>
                )}
                <StatusBadge row={row} />
              </div>

              {row.hasApproach && !feed.unlocked && !isMe && (
                <p className="mt-3 text-sm italic text-zinc-500 dark:text-zinc-400">
                  Locked. Submit your status to read this approach.
                </p>
              )}

              {showDetails && (
                <div className="mt-3 space-y-3">
                  {row.approach && (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">
                      {row.approach}
                    </p>
                  )}
                  {row.code && (
                    <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 text-[13px] leading-relaxed text-zinc-100">
                      <code>{row.code}</code>
                    </pre>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}