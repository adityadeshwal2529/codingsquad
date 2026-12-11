import useCountdown from "../../hooks/useCountdown";
import { MEETING_TYPES } from "../../api/meetingsApi";
import {
  JOIN_WINDOW_MIN,
  canJoinNow,
  formatDate,
  formatDuration,
  formatTime,
  ghostBtnClass,
  primaryBtnClass,
} from "../../utils/meetingUtils";

const boxClass =
  "rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900";

function Unit({ value, label }) {
  return (
    <div>
      <div className="text-2xl font-semibold tabular-nums text-gray-900 dark:text-gray-100">
        {String(value).padStart(2, "0")}
      </div>
      <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
    </div>
  );
}

export default function NextMeetingBox({ meeting, onSchedule }) {
  const left = useCountdown(meeting?.startTime);

  if (!meeting) {
    return (
      <div className={boxClass}>
        <p className="text-xs font-medium uppercase tracking-wide text-green-700 dark:text-green-400">
          Next meeting
        </p>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
          Nothing scheduled right now. A good time to set one up after the next contest.
        </p>
        <button type="button" onClick={onSchedule} className={`${ghostBtnClass} mt-4`}>
          Schedule meeting
        </button>
      </div>
    );
  }

  const joinable = canJoinNow(meeting);

  return (
    <div className={boxClass}>
      <p className="text-xs font-medium uppercase tracking-wide text-green-700 dark:text-green-400">
        Next meeting
      </p>
      <h3 className="mt-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
        {meeting.title}
      </h3>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        {MEETING_TYPES[meeting.type] || "Other"}
      </p>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        {formatDate(meeting.startTime)} at {formatTime(meeting.startTime)} for{" "}
        {formatDuration(meeting.durationMin)}
      </p>

      <div className="mt-5 border-t border-gray-200 pt-5 dark:border-gray-800">
        {left && !left.done ? (
          <div className="grid grid-cols-4 gap-2 text-center">
            <Unit value={left.days} label="Days" />
            <Unit value={left.hours} label="Hours" />
            <Unit value={left.minutes} label="Min" />
            <Unit value={left.seconds} label="Sec" />
          </div>
        ) : (
          <p className="text-center text-sm font-medium text-green-700 dark:text-green-400">
            In progress
          </p>
        )}
      </div>

      <div className="mt-5">
        {joinable ? (
          <a
            href={meeting.meetLink}
            target="_blank"
            rel="noopener noreferrer"
            className={`${primaryBtnClass} w-full`}
          >
            Join meeting
          </a>
        ) : (
          <>
            <span
              aria-disabled="true"
              className="inline-flex w-full cursor-not-allowed select-none items-center justify-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-400 dark:border-gray-800 dark:text-gray-500"
            >
              Join meeting
            </span>
            <p className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400">
              Opens {JOIN_WINDOW_MIN} minutes before the start
            </p>
          </>
        )}
      </div>
    </div>
  );
}