import { Link } from "react-router-dom";
import Skeleton from "../Skeleton.jsx";

const PRIMARY_BTN =
  "inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:text-slate-950 dark:focus-visible:ring-offset-slate-950";

const SMALL_BTN =
  "inline-flex shrink-0 items-center rounded-md border border-slate-300 px-3 py-1.5 text-sm transition hover:border-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:hover:border-slate-500";

const DIFF_COLOR = {
  Easy: "text-emerald-700 dark:text-emerald-400",
  Medium: "text-amber-700 dark:text-amber-400",
  Hard: "text-rose-700 dark:text-rose-400",
};

// Time shown in IST (all weekly boundaries use IST)
const istDay = (d) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

function whenLabel(iso) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
  if (istDay(d) === istDay(new Date())) return { text: `Today, ${time}`, isToday: true };
  if (istDay(d) === istDay(new Date(Date.now() + 86400000))) {
    return { text: `Tomorrow, ${time}`, isToday: false };
  }
  const date = d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  });
  return { text: `${date}, ${time}`, isToday: false };
}

function Row({ title, sub, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 first:pt-0">
      <div className="min-w-0">
        <p className="truncate font-medium">{title}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{sub}</p>
      </div>
      {children}
    </div>
  );
}

// One "today" block: the POTD is big, the other three are plain lines
export function TodaySection({ potd, contestsDone, meeting, streak }) {
  const missing = Math.max(0, streak.needed - streak.solvedToday);
  const meet = meeting ? whenLabel(meeting.startTime) : null;

  return (
    <section className="grid gap-10 border-t-2 border-slate-900 pt-4 dark:border-slate-100 lg:grid-cols-[3fr_2fr]">
      {/* POTD */}
      <div className="min-w-0">
        <p className="text-sm text-slate-500 dark:text-slate-400">Today’s POTD</p>
        <h2 className="font-display mt-1 text-2xl leading-snug">{potd.title}</h2>
        <p className={`num mt-1 text-sm ${DIFF_COLOR[potd.difficulty]}`}>{potd.difficulty}</p>

        {/* One dot per active member, filled if they solved it */}
        <div className="mt-4 flex flex-wrap gap-1.5" aria-hidden="true">
          {Array.from({ length: potd.activeCount }).map((_, i) => (
            <span
              key={i}
              className={`h-3 w-3 rounded-full border ${
                i < potd.solvedCount
                  ? "border-indigo-600 bg-indigo-600"
                  : "border-slate-400 dark:border-slate-500"
              }`}
            />
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <span className="num text-sm text-slate-500 dark:text-slate-400">
            {potd.solvedCount} of {potd.activeCount} solved
          </span>
          {potd.youSolved === false && (
            <Link to="/potd" className={PRIMARY_BTN}>
              Solve now
            </Link>
          )}
          {potd.youSolved === true && (
            <span className="text-sm font-medium text-indigo-700">You solved it</span>
          )}
        </div>
      </div>

      {/* Contests, meeting, streak */}
      <div className="min-w-0 divide-y divide-slate-200 dark:divide-slate-800">
        <Row
          title="Contests done"
          sub={
            <>
              You took part in these.{" "}
              <Link to="/contests" className="text-indigo-700 hover:underline">
                View contests
              </Link>
            </>
          }
        >
          <span className="num text-lg">{contestsDone ?? "-"}</span>
        </Row>

        <Row
          title={meeting ? meeting.title : "No meeting scheduled"}
          sub={meet ? `${meet.text} IST` : "Nothing planned yet."}
        >
          {!meeting ? (
            <Link to="/meetings" className={SMALL_BTN}>
              Schedule one
            </Link>
          ) : meet.isToday ? (
            <a
              href={meeting.meetLink}
              target="_blank"
              rel="noopener noreferrer"
              className={SMALL_BTN}
            >
              Join
            </a>
          ) : (
            <button
              type="button"
              disabled
              title="The join button opens on the meeting day"
              className="shrink-0 cursor-not-allowed rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-400 dark:border-slate-800 dark:text-slate-600"
            >
              Join
            </button>
          )}
        </Row>

        <Row
          title="Team streak"
          sub={`Rule: ${streak.rule === "strict" ? "Strict" : "Soft"}. ${
            missing === 0 ? "Today is safe." : `${missing} more needed today.`
          }`}
        >
          <span className="num text-lg">
            {streak.days} {streak.days === 1 ? "day" : "days"}
          </span>
        </Row>
      </div>
    </section>
  );
}

export function TodaySkeleton() {
  return (
    <section className="grid gap-10 border-t-2 border-slate-900 pt-4 dark:border-slate-100 lg:grid-cols-[3fr_2fr]">
      <div>
        <Skeleton className="h-3 w-24 rounded" />
        <Skeleton className="mt-3 h-7 w-3/4 rounded" />
        <Skeleton className="mt-4 h-3 w-40 rounded" />
        <Skeleton className="mt-6 h-9 w-28 rounded-md" />
      </div>
      <div className="space-y-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i}>
            <Skeleton className="h-4 w-40 rounded" />
            <Skeleton className="mt-2 h-3 w-56 rounded" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Old exports, kept so the current Dashboard.jsx keeps working.
   Once Dashboard.jsx uses <TodaySection />, delete everything below.
------------------------------------------------------------------- */

function Block({ title, children }) {
  return (
    <div className="flex flex-col border-t border-slate-200 pt-4 dark:border-slate-800">
      <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">{title}</p>
      {children}
    </div>
  );
}

export function PotdCard({ potd }) {
  return (
    <Block title="Today’s POTD">
      <p className="num text-3xl">
        {potd.solvedCount}
        <span className="text-lg text-slate-400">/{potd.activeCount}</span>
      </p>
      <p className="text-sm text-slate-500 dark:text-slate-400">solved by the team</p>
      <p className="mt-3 truncate text-sm font-medium" title={potd.title}>
        {potd.title} <span className={DIFF_COLOR[potd.difficulty]}>{potd.difficulty}</span>
      </p>
      <div className="mt-auto pt-4">
        {potd.youSolved === false && (
          <Link to="/potd" className={PRIMARY_BTN}>
            Solve now
          </Link>
        )}
        {potd.youSolved === true && (
          <p className="text-sm font-medium text-indigo-700">You solved it</p>
        )}
      </div>
    </Block>
  );
}

export function ContestsCard({ contestsDone }) {
  return (
    <Block title="Contests done">
      <p className="num text-3xl">{contestsDone ?? "-"}</p>
      <p className="text-sm text-slate-500 dark:text-slate-400">contests you took part in</p>
      <div className="mt-auto pt-4">
        <Link to="/contests" className="text-sm font-medium text-indigo-700 hover:underline">
          View contests
        </Link>
      </div>
    </Block>
  );
}

export function MeetingCard({ meeting }) {
  if (!meeting) {
    return (
      <Block title="Upcoming meeting">
        <p className="text-sm text-slate-500 dark:text-slate-400">No meeting scheduled.</p>
        <div className="mt-auto pt-4">
          <Link to="/meetings" className={SMALL_BTN}>
            Schedule one
          </Link>
        </div>
      </Block>
    );
  }
  const { text, isToday } = whenLabel(meeting.startTime);
  return (
    <Block title="Upcoming meeting">
      <p className="truncate font-semibold" title={meeting.title}>
        {meeting.title}
      </p>
      <p className="text-sm text-slate-500 dark:text-slate-400">{text} IST</p>
      <div className="mt-auto pt-4">
        {isToday ? (
          <a href={meeting.meetLink} target="_blank" rel="noopener noreferrer" className={PRIMARY_BTN}>
            Join meeting
          </a>
        ) : (
          <button
            type="button"
            disabled
            title="The join button opens on the meeting day"
            className="cursor-not-allowed rounded-md border border-slate-200 px-4 py-2 text-sm text-slate-400 dark:border-slate-800 dark:text-slate-600"
          >
            Join meeting
          </button>
        )}
      </div>
    </Block>
  );
}

export function StreakCard({ streak }) {
  const missing = Math.max(0, streak.needed - streak.solvedToday);
  return (
    <Block title="Team streak">
      <p className="num text-3xl">
        {streak.days}
        <span className="text-lg text-slate-400"> {streak.days === 1 ? "day" : "days"}</span>
      </p>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Rule: {streak.rule === "strict" ? "Strict" : "Soft"}
      </p>
      <p
        className={`mt-auto pt-4 text-sm font-medium ${
          missing === 0 ? "text-indigo-700" : "text-amber-700 dark:text-amber-400"
        }`}
      >
        {missing === 0 ? "Today is safe" : `${missing} more needed today`}
      </p>
    </Block>
  );
}

export function CardsSkeleton() {
  return Array.from({ length: 4 }).map((_, i) => (
    <div key={i} className="border-t border-slate-200 pt-4 dark:border-slate-800">
      <Skeleton className="h-3 w-24 rounded" />
      <Skeleton className="mt-4 h-8 w-16 rounded" />
      <Skeleton className="mt-3 h-3 w-32 rounded" />
      <Skeleton className="mt-6 h-9 w-28 rounded-md" />
    </div>
  ));
}