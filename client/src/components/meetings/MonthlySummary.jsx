import { formatDuration, formatMonthYear } from "../../utils/meetingUtils";

export default function MonthlySummary({ summary }) {
  const stats = [
    { label: "Total meetings", value: summary.totalMeetings },
    { label: "Total attendees", value: summary.totalAttendance },
    { label: "Average attendees", value: summary.averageAttendance },
    { label: "Total meeting time", value: formatDuration(summary.totalMinutes) },
    { label: "Mock interviews", value: summary.mockInterviews },
  ];

  return (
    <section className="mt-14 border-t border-gray-200 pt-8 dark:border-gray-800">
      <div className="flex items-baseline justify-between">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          This month
        </h2>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {formatMonthYear()}
        </span>
      </div>

      {summary.totalMeetings === 0 ? (
        <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
          No meetings held this month yet.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-y-6 divide-gray-200 md:grid-cols-5 md:divide-x dark:divide-gray-800">
          {stats.map((s) => (
            <div key={s.label} className="md:px-6 md:first:pl-0">
              <div className="text-2xl font-semibold tabular-nums text-gray-900 dark:text-gray-100">
                {s.value}
              </div>
              <div className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}