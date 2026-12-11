import { useState } from "react";
import AttendeeAvatars from "./AttendeeAvatars";
import MeetingNotes from "./MeetingNotes";
import { MEETING_TYPES } from "../../api/meetingsApi";
import {
  JOIN_WINDOW_MIN,
  canJoinNow,
  downloadIcs,
  formatDate,
  formatDuration,
  formatTime,
  primaryBtnClass,
} from "../../utils/meetingUtils";

const tagClass = {
  contest: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  other: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  mock: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
};

export default function MeetingRow({ meeting, members, isPast, onSaveNotes }) {
  const [open, setOpen] = useState(false);
  const joinable = canJoinNow(meeting);
  const people = isPast ? meeting.attended : meeting.invited;

  return (
    <li className="py-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-medium text-gray-900 dark:text-gray-100">
              {meeting.title}
            </h3>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                tagClass[meeting.type] || tagClass.other
              }`}
            >
              {MEETING_TYPES[meeting.type] || "Other"}
            </span>
          </div>

          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {formatDate(meeting.startTime)} at {formatTime(meeting.startTime)} for{" "}
            {formatDuration(meeting.durationMin)}
          </p>

          {meeting.linkedContest && (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Linked: {meeting.linkedContest}
            </p>
          )}
          {meeting.agenda && (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {meeting.type === "mock" ? "Topic" : "Agenda"}: {meeting.agenda}
            </p>
          )}

          <div className="mt-3 flex items-center gap-3">
            <AttendeeAvatars ids={people} members={members} />
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {isPast
                ? `${meeting.attended.length} attended`
                : `${meeting.invited.length} invited`}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          {isPast ? (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className="text-sm text-green-700 hover:underline dark:text-green-400"
            >
              {open ? "Hide notes" : meeting.notes ? "View notes" : "Add notes"}
            </button>
          ) : (
            <>
              {joinable ? (
                <a
                  href={meeting.meetLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primaryBtnClass}
                >
                  Join
                </a>
              ) : (
                <span
                  aria-disabled="true"
                  title={`Opens ${JOIN_WINDOW_MIN} minutes before the start`}
                  className="inline-flex cursor-not-allowed select-none items-center justify-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-400 dark:border-gray-800 dark:text-gray-500"
                >
                  Join
                </span>
              )}
              <button
                type="button"
                onClick={() => downloadIcs(meeting)}
                className="text-xs text-gray-500 hover:underline dark:text-gray-400"
              >
                Add to calendar (.ics)
              </button>
            </>
          )}
        </div>
      </div>

      {isPast && open && (
        <div className="mt-4">
          <MeetingNotes meeting={meeting} members={members} onSave={onSaveNotes} />
        </div>
      )}
    </li>
  );
}