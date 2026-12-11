
import { useState } from "react";
import InvitePicker from "./InvitePicker";
import { MEETING_TYPES } from "../../api/meetingsApi";
import {
  getLocalDateTimeMin,
  ghostBtnClass,
  inputClass,
  labelClass,
  primaryBtnClass,
} from "../../utils/meetingUtils";

const DURATIONS = [30, 45, 60, 75, 90, 120];

const buildInitial = (members, type, defaults) => ({
  title: "",
  type,
  startTime: "",
  durationMin: 60,
  linkedContest: "",
  agenda: "",
  meetLink: "",
  invited: members.map((m) => m.id),
  ...defaults,
});

// Used by the "Schedule meeting" modal and the "Schedule a mock interview" section.
// fixedType hides the type picker (used for mock interviews).
export default function MeetingForm({
  members,
  fixedType,
  defaults = {},
  submitLabel = "Schedule",
  onSubmit,
  onCancel,
}) {
  const startType = fixedType || defaults.type || "contest";
  const [form, setForm] = useState(() => buildInitial(members, startType, defaults));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const type = fixedType || form.type;
  const isMock = type === "mock";

  const set = (field) => (e) => {
    setDone(false);
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Please add a title.");
    if (!form.startTime) return setError("Please pick a date and time.");
    if (new Date(form.startTime) <= new Date())
      return setError("Please pick a time in the future.");
    if (form.invited.length === 0)
      return setError("Select at least one member to invite.");

    try {
      setSaving(true);
      setError("");
      await onSubmit({
        ...form,
        type,
        title: form.title.trim(),
        startTime: new Date(form.startTime).toISOString(),
      });
      setForm(buildInitial(members, startType, defaults));
      setDone(true);
    } catch (err) {
      setError("Could not schedule the meeting. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className={fixedType ? "sm:col-span-2" : ""}>
          <label htmlFor="mf-title" className={labelClass}>
            Title
          </label>
          <input
            id="mf-title"
            value={form.title}
            onChange={set("title")}
            placeholder={isMock ? "Mock interview: Arrays and DP" : "Weekly Contest discussion"}
            className={inputClass}
          />
        </div>

        {!fixedType && (
          <div>
            <label htmlFor="mf-type" className={labelClass}>
              Type
            </label>
            <select
              id="mf-type"
              value={form.type}
              onChange={set("type")}
              className={inputClass}
            >
              {Object.entries(MEETING_TYPES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label htmlFor="mf-start" className={labelClass}>
            Date and time
          </label>
          <input
            id="mf-start"
            type="datetime-local"
            min={getLocalDateTimeMin()}
            value={form.startTime}
            onChange={set("startTime")}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="mf-duration" className={labelClass}>
            Duration
          </label>
          <select
            id="mf-duration"
            value={form.durationMin}
            onChange={set("durationMin")}
            className={inputClass}
          >
            {DURATIONS.map((d) => (
              <option key={d} value={d}>
                {d} minutes
              </option>
            ))}
          </select>
        </div>

        {isMock ? (
          <div className="sm:col-span-2">
            <label htmlFor="mf-agenda" className={labelClass}>
              Topic or company (optional)
            </label>
            <input
              id="mf-agenda"
              value={form.agenda}
              onChange={set("agenda")}
              placeholder="DP, or Amazon style"
              className={inputClass}
            />
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="mf-linked" className={labelClass}>
                Linked contest or problem (optional)
              </label>
              <input
                id="mf-linked"
                value={form.linkedContest}
                onChange={set("linkedContest")}
                placeholder="Weekly Contest 470"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="mf-agenda" className={labelClass}>
                Agenda (optional)
              </label>
              <input
                id="mf-agenda"
                value={form.agenda}
                onChange={set("agenda")}
                placeholder="Go through Q3 and Q4"
                className={inputClass}
              />
            </div>
          </>
        )}

        <div className="sm:col-span-2">
          <label htmlFor="mf-link" className={labelClass}>
            Meet link (optional)
          </label>
          <input
            id="mf-link"
            value={form.meetLink}
            onChange={set("meetLink")}
            placeholder="Leave empty to create a Google Meet link automatically"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <span className={labelClass}>Who to invite</span>
        <InvitePicker
          members={members}
          selected={form.invited}
          onChange={(invited) => {
            setDone(false);
            setForm((f) => ({ ...f, invited }));
          }}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {done && !error && (
        <p className="text-sm text-green-700 dark:text-green-400">
          Meeting scheduled. You can find it under Upcoming.
        </p>
      )}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving} className={primaryBtnClass}>
          {saving ? "Scheduling..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={ghostBtnClass}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}