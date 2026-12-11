import { useEffect } from "react";
import MeetingForm from "./MeetingForm";

export default function ScheduleMeetingModal({ members, defaults, onSubmit, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-10"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-meeting-title"
        className="w-full max-w-2xl rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2
            id="schedule-meeting-title"
            className="text-lg font-semibold text-gray-900 dark:text-gray-100"
          >
            Schedule meeting
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md px-2 py-1 text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            Close
          </button>
        </div>

        <MeetingForm
          members={members}
          defaults={defaults}
          submitLabel="Schedule meeting"
          onSubmit={onSubmit}
          onCancel={onClose}
        />
      </div>
    </div>
  );
}