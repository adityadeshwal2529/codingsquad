import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import useMeetings from "../hooks/useMeetings";
import MeetingRow from "../components/meetings/MeetingRow";
import NextMeetingBox from "../components/meetings/NextMeetingBox";
import MockInterviewSection from "../components/meetings/MockInterviewSection";
import MonthlySummary from "../components/meetings/MonthlySummary";
import ScheduleMeetingModal from "../components/meetings/ScheduleMeetingModal";
import MeetingsSkeleton from "../components/meetings/MeetingsSkeleton";
import { ghostBtnClass, primaryBtnClass } from "../utils/meetingUtils";

const TABS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
];

export default function Meetings() {
  const { meetings, summary, members, loading, error, schedule, saveNotes, reload } =
    useMeetings();
  const [tab, setTab] = useState("upcoming");
  const [showModal, setShowModal] = useState(false);
  const [, setTick] = useState(0);

  // The Contests page can open the form with a contest prefilled:
  // navigate("/meetings", { state: { linkedContest: "Weekly Contest 470" } })
  const location = useLocation();
  const prefillContest = location.state?.linkedContest || "";

  useEffect(() => {
    if (prefillContest) setShowModal(true);
  }, [prefillContest]);

  // Re-render every 30s so the Join buttons activate on time.
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const list = meetings[tab];
  const next = meetings.upcoming[0] || null;
  const isPast = tab === "past";

  const handleModalSubmit = async (payload) => {
    await schedule(payload);
    setShowModal(false);
    setTab("upcoming");
  };

  const handleMockSubmit = async (payload) => {
    await schedule(payload);
    setTab("upcoming");
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
          Meetings
        </h1>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          disabled={loading || !!error}
          className={primaryBtnClass}
        >
          Schedule meeting
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Meetings"
        className="mt-6 flex gap-6 border-b border-gray-200 dark:border-gray-800"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 pb-3 text-sm font-medium transition-colors ${
              tab === t.id
                ? "border-green-600 text-green-700 dark:border-green-500 dark:text-green-400"
                : "border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading ? (
          <MeetingsSkeleton />
        ) : error ? (
          <div className="py-10">
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
            <button type="button" onClick={reload} className={`${ghostBtnClass} mt-4`}>
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
              <div className="lg:col-span-2">
                {list.length === 0 ? (
                  <p className="py-6 text-sm text-gray-600 dark:text-gray-400">
                    {isPast
                      ? "No past meetings yet."
                      : "No upcoming meetings. Schedule one after the next contest."}
                  </p>
                ) : (
                  <ul className="divide-y divide-gray-200 dark:divide-gray-800">
                    {list.map((m) => (
                      <MeetingRow
                        key={m.id}
                        meeting={m}
                        members={members}
                        isPast={isPast}
                        onSaveNotes={saveNotes}
                      />
                    ))}
                  </ul>
                )}
              </div>

              <aside>
                <NextMeetingBox meeting={next} onSchedule={() => setShowModal(true)} />
              </aside>
            </div>

            <MockInterviewSection members={members} onSubmit={handleMockSubmit} />

            {summary && <MonthlySummary summary={summary} />}
          </>
        )}
      </div>

      {showModal && (
        <ScheduleMeetingModal
          members={members}
          defaults={{ type: "contest", linkedContest: prefillContest }}
          onSubmit={handleModalSubmit}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}