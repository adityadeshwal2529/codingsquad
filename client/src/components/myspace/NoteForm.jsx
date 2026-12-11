import { useState } from 'react';
import {
  BTN_GHOST,
  BTN_PRIMARY,
  INPUT,
  MAX_NOTE_LENGTH,
  MAX_TITLE_LENGTH,
  TOPICS,
} from '../../utils/mySpaceUtils';

export default function NoteForm({ initial, onSave, onCancel }) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [topic, setTopic] = useState(initial?.topic ?? 'Other');
  const [body, setBody] = useState(initial?.body ?? '');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setBusy(true);
    await onSave({
      ...(initial?.id ? { id: initial.id } : {}),
      title: title.trim(),
      topic,
      body,
    });
    setBusy(false);
  };

  return (
    <form
      onSubmit={submit}
      className="mt-5 space-y-3 border-b border-slate-200 pb-5 dark:border-slate-800"
    >
      <div className="grid grid-cols-3 gap-3">
        <input
          className={`${INPUT} col-span-2`}
          placeholder="Title"
          value={title}
          maxLength={MAX_TITLE_LENGTH}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <select
          className={INPUT}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          aria-label="Topic"
        >
          {TOPICS.map((t) => (
            <option key={t} value={t} className="text-slate-900">
              {t}
            </option>
          ))}
        </select>
      </div>
      <textarea
        className={`${INPUT} min-h-40 font-mono`}
        placeholder="Write your note. Text and code only."
        value={body}
        maxLength={MAX_NOTE_LENGTH}
        onChange={(e) => setBody(e.target.value)}
        required
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {body.length} / {MAX_NOTE_LENGTH}
        </span>
        <div className="flex gap-2">
          <button type="button" className={BTN_GHOST} onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className={BTN_PRIMARY} disabled={busy}>
            {initial?.id ? 'Save changes' : 'Save note'}
          </button>
        </div>
      </div>
    </form>
  );
}