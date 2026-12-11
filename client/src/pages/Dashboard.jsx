import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { getDashboard } from "../api/dashboard.js";
import MembersTable, { MembersTableSkeleton } from "../components/MembersTable.jsx";
import { TodaySection, TodaySkeleton } from "../components/dashboard/SummaryCards.jsx";
import RatingChart from "../components/dashboard/RatingChart.jsx";
import TopicStrength from "../components/dashboard/TopicStrength.jsx";
import ActivityHeatmap from "../components/dashboard/ActivityHeatmap.jsx";
import ActivityFeed from "../components/dashboard/ActivityFeed.jsx";
import LeaderboardPreview from "../components/dashboard/LeaderboardPreview.jsx";
import OpenDoubts from "../components/dashboard/OpenDoubts.jsx";

// Today's date in IST, e.g. "Friday, 6 Nov"
const today = () =>
  new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  });

// Current hour in IST (0 to 23)
const istHour = () =>
  new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })).getHours();

// One of three greetings, picked once per visit
function buildGreetings(name) {
  const h = istHour();
  const byTime =
    h < 5
      ? `Still up, ${name}?`
      : h < 12
      ? `Good morning, ${name}`
      : h < 17
      ? `Good afternoon, ${name}`
      : h < 21
      ? `Good evening, ${name}`
      : `Hi, ${name}`;
  return [byTime, `Hi, ${name}`, `What’s up, ${name}`];
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const firstName = (user.name || "there").split(" ")[0];
  const [greeting] = useState(() => {
    const options = buildGreetings(firstName);
    // Time-based greeting is shown most of the time
    return Math.random() < 0.6 ? options[0] : options[1 + Math.floor(Math.random() * 2)];
  });

  useEffect(() => {
    setError(null);
    setData(null);
    getDashboard()
      .then(setData)
      .catch(() => setError("Could not load the dashboard. Please try again."));
  }, [attempt]);

  if (error) {
    return (
      <div className="mt-8 rounded-md border border-red-300 p-6 text-red-700 dark:border-red-900 dark:text-red-300">
        <p>{error}</p>
        <button
          type="button"
          onClick={() => setAttempt((a) => a + 1)}
          className="mt-3 rounded-md border border-red-400 px-4 py-2 text-sm font-medium hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="pt-6">
        <h1 className="font-display text-3xl leading-tight">{greeting}</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          {today()}. The week closes on Sunday night (IST).
        </p>
      </div>

      {/* Today: POTD is the main item, the rest are plain lines */}
      {data ? (
        <TodaySection
          potd={data.potd}
          contestsDone={data.contestsDone}
          meeting={data.meeting}
          streak={data.streak}
        />
      ) : (
        <TodaySkeleton />
      )}

      {/* Members */}
      <section aria-label="Members">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-semibold">Members</h2>
          {data && (
            <span className="num text-sm text-slate-500 dark:text-slate-400">
              {data.members.length} {data.members.length === 1 ? "member" : "members"}
            </span>
          )}
        </div>

        {data ? (
          <>
            <MembersTable members={data.members} youId={user.id} />
            {data.members.length === 1 && (
              <p className="mt-4 border-t border-slate-200 pt-4 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                It’s just you for now. Share the invite code from the top bar to bring your
                friends in.
              </p>
            )}
          </>
        ) : (
          <MembersTableSkeleton />
        )}
      </section>

      {/* Rating comparison and topic strength */}
      <section aria-label="Progress" className="grid gap-x-10 gap-y-10 xl:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0">
          <RatingChart />
        </div>
        <div className="min-w-0">
          <TopicStrength />
        </div>
      </section>

      {/* Activity heatmap */}
      <ActivityHeatmap />

      {/* Activity feed, top 3 and open doubts */}
      <section aria-label="Updates" className="grid gap-x-10 gap-y-10 xl:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0">
          <ActivityFeed />
        </div>
        <div className="min-w-0 space-y-10">
          <LeaderboardPreview />
          <OpenDoubts />
        </div>
      </section>
    </div>
  );
}