import { useState } from "react";
import {
  ghostBtnClass,
  inputClass,
  primaryBtnClass,
} from "../../utils/meetingUtils";

// Team notes for a past meeting: what we learned + action items. Visible to the whole team.
export default function MeetingNotes({ meeting, members, onSave }) {
  const notes = meeting.notes;
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState({ learned: "", actionItems: [] });

  const nameOf = (id) => members.find((m) => m.id === id)?.name || "Unassigned";

  const startEdit = () => {
    setDraft({
      learned: notes?.learned || "",
      actionItems: (notes?.actionItems || []).map((a) => ({ ...a })),
    });
    setError("");
    setEditing(true);
  };

  const updateItem = (id, patch) =>
    setDraft((d) => ({
      ...d,
      actionItems: d.actionItems.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));

  const addItem = () =>
    setDraft((d) => ({
      ...d,
      actionItems: [
        ...d.actionItems,
        { id: `a${Date.now()}`, text: "", assignee: members[0]?.id || "", done: false },
      ],
    }));

  const removeItem = (id) =>
    setDraft((d) => ({ ...d, actionItems: d.actionItems.filter((a) => a.id !== id) }));

  const save = async () => {
    try {
      setSaving(true);
      setError("");
      await onSave(meeting.id, {
        learned: draft.learned.trim(),
        actionItems: draft.actionItems.filter((a) => a.text.trim()),
      });
      setEditing(false);
    } catch (err) {
      setError("Could not save the notes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const toggleDone = async (itemId) => {
    try {
      await onSave(meeting.id, {
        ...notes,
        actionItems: notes.actionItems.map((a) =>
          a.id === itemId ? { ...a, done: !a.done } : a
        ),
      });
    } catch (err) {
      setError("Could not update the action item.");
    }
  };

  if (editing) {
    return (
      <div className="space-y-4 border-l-2 border-green-600/60 pl-4">
        <div>
          <label
            htmlFor={`learned-${meeting.id}`}
            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            What we learned
          </label>
          <textarea
            id={`learned-${meeting.id}`}
            rows={4}
            value={draft.learned}
            onChange={(e) => setDraft((d) => ({ ...d, learned: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Action items
          </span>
          <div className="space-y-2">
            {draft.actionItems.map((a) => (
              <div key={a.id} className="flex items-center gap-2">
                <input
                  value={a.text}
                  onChange={(e) => updateItem(a.id, { text: e.target.value })}
                  placeholder="What needs to be done"
                  className={inputClass}
                />
                <select
                  value={a.assignee}
                  onChange={(e) => updateItem(a.id, { assignee: e.target.value })}
                  className={`${inputClass} max-w-[9rem]`}
                  aria-label="Assignee"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => removeItem(a.id)}
                  className="px-2 text-sm text-gray-500 hover:text-red-600 dark:text-gray-400"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addItem}
            className="mt-2 text-sm text-green-700 hover:underline dark:text-green-400"
          >
            Add action item
          </button>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button type="button" onClick={save} disabled={saving} className={primaryBtnClass}>
            {saving ? "Saving..." : "Save notes"}
          </button>
          <button type="button" onClick={() => setEditing(false)} className={ghostBtnClass}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (!notes) {
    return (
      <div className="flex items-center gap-4 border-l-2 border-gray-200 pl-4 dark:border-gray-800">
        <p className="text-sm text-gray-600 dark:text-gray-400">No notes yet.</p>
        <button
          type="button"
          onClick={startEdit}
          className="text-sm text-green-700 hover:underline dark:text-green-400"
        >
          Add notes
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 border-l-2 border-green-600/60 pl-4">
      <div>
        <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
          What we learned
        </h4>
        <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">
          {notes.learned || "Nothing written yet."}
        </p>
      </div>

      <div>
        <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
          Action items
        </h4>
        {notes.actionItems.length === 0 ? (
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">None.</p>
        ) : (
          <ul className="mt-1 space-y-1.5">
            {notes.actionItems.map((a) => (
              <li key={a.id}>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={a.done}
                    onChange={() => toggleDone(a.id)}
                    className="h-4 w-4 accent-green-600"
                  />
                  <span
                    className={
                      a.done
                        ? "text-gray-500 line-through dark:text-gray-500"
                        : "text-gray-800 dark:text-gray-200"
                    }
                  >
                    {a.text}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {nameOf(a.assignee)}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={startEdit}
        className="text-sm text-green-700 hover:underline dark:text-green-400"
      >
        Edit notes
      </button>
    </div>
  );
}