import { getProfileLinks } from "../utils/profileLinks.js";

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-lg font-semibold leading-tight">{value ?? "-"}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

// isYou highlights the logged-in user's own card, all other cards stay plain
export default function MemberCard({ member, isYou = false }) {
  const links = getProfileLinks(member);
  const initial = (member.name || "?").trim().charAt(0).toUpperCase() || "?";
  const classLine = [member.year, member.branch].filter(Boolean).join(" · ");
  const { stats, potdDone, onLeave, statsHidden, syncError, updatedHoursAgo } = member;

  return (
    <div
      className={`rounded-xl border bg-white p-5 shadow-sm dark:bg-slate-900 ${
        isYou
          ? "border-emerald-500/60 ring-1 ring-emerald-500/30"
          : "border-slate-200 dark:border-slate-800"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4">
          {member.photoUrl ? (
            <img
              src={member.photoUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xl font-semibold text-white">
              {initial}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate font-semibold">{member.name || "Your name"}</p>
              {isYou && (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  You
                </span>
              )}
            </div>
            <p className="truncate text-sm text-slate-500 dark:text-slate-400">
              {classLine || "Year and branch"}
            </p>
          </div>
        </div>

        {/* Status badge: leave beats POTD */}
        {onLeave ? (
          <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            On leave
          </span>
        ) : potdDone !== undefined ? (
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
              potdDone
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
            }`}
          >
            {potdDone ? "POTD done" : "POTD pending"}
          </span>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {links.length > 0 ? (
          links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {l.label}
            </a>
          ))
        ) : (
          <span className="text-xs text-slate-400">Your profile links appear here</span>
        )}
      </div>

      <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
        {syncError ? (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            Profile incomplete: {syncError}
          </p>
        ) : statsHidden ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            This member keeps their stats private.
          </p>
        ) : stats ? (
          <>
            <div className="grid grid-cols-3 gap-2">
              <Stat label="Solved" value={stats.solved} />
              <Stat label="Rating" value={stats.rating} />
              <Stat label="Streak" value={`${stats.streak}${onLeave ? " ❄️" : " 🔥"}`} />
            </div>
            <p className="mt-3 text-xs">
              <span className="text-emerald-600 dark:text-emerald-400">Easy {stats.easy}</span>
              <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
              <span className="text-amber-600 dark:text-amber-400">Medium {stats.medium}</span>
              <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
              <span className="text-rose-600 dark:text-rose-400">Hard {stats.hard}</span>
            </p>
            {updatedHoursAgo !== undefined && (
              <p className="mt-2 text-xs text-slate-400">
                {updatedHoursAgo === 0 ? "Updated just now" : `Updated ${updatedHoursAgo}h ago`}
              </p>
            )}
          </>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Stats appear after your first sync
          </p>
        )}
      </div>
    </div>
  );
}