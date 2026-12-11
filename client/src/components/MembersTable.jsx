import { getProfileLinks } from "../utils/profileLinks.js";
import Skeleton from "./Skeleton.jsx";

const TH = "px-2 py-2 text-left text-sm font-medium text-slate-500 dark:text-slate-400";
const TD = "px-2 py-3 align-middle";

function Avatar({ member }) {
  if (member.photoUrl) {
    return (
      <img
        src={member.photoUrl}
        alt=""
        referrerPolicy="no-referrer"
        className="h-9 w-9 shrink-0 rounded-md object-cover"
      />
    );
  }
  const initial = (member.name || "?").trim().charAt(0).toUpperCase() || "?";
  return (
    <div className="num flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-900 text-sm text-slate-50 dark:bg-slate-100 dark:text-slate-900">
      {initial}
    </div>
  );
}

function Status({ member }) {
  if (member.onLeave) {
    return (
      <span className="rounded-full border border-amber-600 px-2.5 py-0.5 text-xs text-amber-700 dark:border-amber-500 dark:text-amber-400">
        On leave
      </span>
    );
  }
  if (member.potdDone === undefined) return <span className="text-slate-400">-</span>;
  return member.potdDone ? (
    <span className="rounded-full border border-indigo-600 px-2.5 py-0.5 text-xs text-indigo-700">
      Done
    </span>
  ) : (
    <span className="rounded-full border border-slate-300 px-2.5 py-0.5 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
      Pending
    </span>
  );
}

function Row({ member, isYou }) {
  const links = getProfileLinks(member);
  const classLine = [member.year, member.branch].filter(Boolean).join(", ");
  const { stats, statsHidden, syncError, updatedHoursAgo, onLeave } = member;

  return (
    <tr className="border-b border-slate-200 dark:border-slate-800">
      <td
        className={`${TD} ${
          isYou ? "shadow-[inset_3px_0_0_var(--color-indigo-600)] pl-4" : ""
        }`}
      >
        <div className="flex items-center gap-3">
          <Avatar member={member} />
          <div className="min-w-0">
            <p className="truncate font-medium">
              {member.name || "Your name"}
              {isYou && <span className="ml-2 text-xs font-normal text-indigo-700">You</span>}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {classLine || "Year and branch"}
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 underline-offset-2 hover:text-indigo-700 hover:underline"
                >
                  {l.label}
                </a>
              ))}
            </p>
          </div>
        </div>
      </td>

      {syncError ? (
        <td colSpan={4} className={`${TD} text-sm text-red-700 dark:text-red-400`}>
          Profile incomplete: {syncError}
        </td>
      ) : statsHidden ? (
        <td colSpan={4} className={`${TD} text-sm text-slate-500 dark:text-slate-400`}>
          This member keeps their stats private.
        </td>
      ) : stats ? (
        <>
          <td className={`${TD} num text-right`}>{stats.solved}</td>
          <td className={`${TD} num whitespace-nowrap`}>
            <span className="text-emerald-700 dark:text-emerald-400">{stats.easy}</span>
            <span className="text-slate-400"> / </span>
            <span className="text-amber-700 dark:text-amber-400">{stats.medium}</span>
            <span className="text-slate-400"> / </span>
            <span className="text-rose-700 dark:text-rose-400">{stats.hard}</span>
          </td>
          <td className={`${TD} num text-right`}>{stats.rating ?? "-"}</td>
          <td className={`${TD} num whitespace-nowrap text-right`}>
            {stats.streak}
            {onLeave && <span className="ml-1 font-sans text-xs text-slate-500">frozen</span>}
          </td>
        </>
      ) : (
        <td colSpan={4} className={`${TD} text-sm text-slate-500 dark:text-slate-400`}>
          Stats appear after the first sync.
        </td>
      )}

      <td className={TD}>
        <Status member={member} />
      </td>
      <td className={`${TD} num whitespace-nowrap text-right text-xs text-slate-500 dark:text-slate-400`}>
        {updatedHoursAgo === undefined
          ? "-"
          : updatedHoursAgo === 0
          ? "just now"
          : `${updatedHoursAgo}h ago`}
      </td>
    </tr>
  );
}

export default function MembersTable({ members, youId }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-900 dark:border-slate-100">
            <th className={TH}>Member</th>
            <th className={`${TH} text-right`}>Solved</th>
            <th className={TH}>Easy / Medium / Hard</th>
            <th className={`${TH} text-right`}>Rating</th>
            <th className={`${TH} text-right`}>Streak</th>
            <th className={TH}>POTD</th>
            <th className={`${TH} text-right`}>Updated</th>
          </tr>
        </thead>
        <tbody>
          {members.map((m) => (
            <Row key={m.id} member={m} isYou={m.id === youId} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MembersTableSkeleton() {
  return (
    <div className="border-t border-slate-900 dark:border-slate-100">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 border-b border-slate-200 py-3 dark:border-slate-800"
        >
          <Skeleton className="h-9 w-9 rounded-md" />
          <Skeleton className="h-4 w-40 rounded" />
          <Skeleton className="ml-auto h-4 w-64 rounded" />
        </div>
      ))}
    </div>
  );
}