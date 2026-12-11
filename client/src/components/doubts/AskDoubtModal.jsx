import { useEffect, useState } from 'react';
import { CONTESTS, POTD_TODAY } from '../../api/doubts';
import {
  DIFFICULTIES, DIFFICULTY_STYLE, MAX_TAGS, QUESTIONS, QUESTION_DIFFICULTY, SOURCES, TOPICS,
} from '../../utils/doubtConstants';

const inputCls =
  'w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:border-zinc-700 dark:text-zinc-100';

const seg = (on) =>
  `rounded-md border px-3 py-1.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
    on
      ? 'border-blue-600 bg-blue-600 text-white'
      : 'border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800'
  }`;

function Field({ label, error, children }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-zinc-800 dark:text-zinc-200">{label}</p>
      {children}
      {error && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}

function nameFromUrl(ref) {
  const slug = ref.split('/problems/')[1]?.split('/')[0];
  return slug ? slug.replace(/-/g, ' ') : ref;
}

export default function AskDoubtModal({ members, currentUserId, initial, onSubmit, onClose }) {
  const editing = Boolean(initial);
  const [form, setForm] = useState(() =>
    initial
      ? {
          source: initial.source, contestId: CONTESTS[0].id, question: 'Q1', problemRef: '',
          title: initial.title, tags: initial.tags, difficulty: initial.difficulty, askedTo: initial.askedTo,
        }
      : {
          source: 'potd', contestId: CONTESTS[0].id, question: 'Q1', problemRef: '',
          title: '', tags: [], difficulty: '', askedTo: 'all',
        }
  );
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  // Auto-fill difficulty and topics when the problem comes from POTD or a contest
  useEffect(() => {
    if (editing) return;
    if (form.source === 'potd') {
      setForm((f) => ({ ...f, difficulty: POTD_TODAY.difficulty, tags: POTD_TODAY.tags }));
    } else if (form.source === 'contest') {
      setForm((f) => ({ ...f, difficulty: QUESTION_DIFFICULTY[f.question] }));
    } else {
      setForm((f) => ({ ...f, difficulty: '', tags: [] }));
    }
  }, [form.source, form.question, editing]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toggleTag = (t) =>
    setForm((f) => {
      if (f.tags.includes(t)) return { ...f, tags: f.tags.filter((x) => x !== t) };
      if (f.tags.length >= MAX_TAGS) return f;
      return { ...f, tags: [...f.tags, t] };
    });

  function buildProblem() {
    if (form.source === 'potd') return { name: POTD_TODAY.name, url: POTD_TODAY.url };
    if (form.source === 'contest') {
      const c = CONTESTS.find((x) => x.id === form.contestId);
      return { name: `${c.name} ${form.question}`, url: c.url };
    }
    if (form.source === 'other') {
      const ref = form.problemRef.trim();
      const isUrl = ref.startsWith('http');
      return { name: isUrl ? nameFromUrl(ref) : ref, url: isUrl ? ref : '' };
    }
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = {};
    if (form.title.trim().length < 5) err.title = 'Write a short title (at least 5 characters).';
    if (!form.tags.length) err.tags = 'Pick at least one topic.';
    if (!form.difficulty) err.difficulty = 'Choose a difficulty.';
    if (!editing && form.source === 'other' && !form.problemRef.trim()) err.problem = 'Add the problem link or name.';
    setErrors(err);
    if (Object.keys(err).length) return;

    setSaving(true);
    setSubmitError('');
    try {
      const base = { title: form.title, tags: form.tags, difficulty: form.difficulty, askedTo: form.askedTo };
      await onSubmit(editing ? base : { ...base, source: form.source, problem: buildProblem() });
    } catch (e2) {
      setSubmitError(e2.message || 'Something went wrong. Try again.');
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:py-12"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        role="dialog" aria-modal="true" aria-label={editing ? 'Edit doubt' : 'Ask a doubt'}
        onSubmit={handleSubmit}
        className="w-full max-w-xl space-y-6 rounded-lg bg-white p-6 shadow-xl dark:bg-zinc-900"
      >
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          {editing ? 'Edit doubt' : 'Ask a doubt'}
        </h2>

        <Field label="Where is this from?">
          <div className="flex flex-wrap gap-2">
            {SOURCES.map((s) => (
              <button
                key={s.value} type="button" disabled={editing}
                aria-pressed={form.source === s.value}
                onClick={() => set('source', s.value)}
                className={seg(form.source === s.value)}
              >
                {s.label}
              </button>
            ))}
          </div>

          {form.source === 'potd' && (
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">Linked to today's POTD.</p>
          )}
          {form.source === 'contest' && !editing && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <select
                value={form.contestId} onChange={(e) => set('contestId', e.target.value)}
                className="rounded-md border border-zinc-300 bg-transparent px-2.5 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
              >
                {CONTESTS.map((c) => (
                  <option key={c.id} value={c.id} className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                {QUESTIONS.map((q) => (
                  <button key={q} type="button" onClick={() => set('question', q)} className={seg(form.question === q)}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          {form.source === 'other' && !editing && (
            <div className="mt-3">
              <input
                value={form.problemRef} onChange={(e) => set('problemRef', e.target.value)}
                placeholder="LeetCode problem link or name" className={inputCls}
              />
              {errors.problem && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.problem}</p>}
            </div>
          )}
        </Field>

        <Field label="Title" error={errors.title}>
          <input
            value={form.title} onChange={(e) => set('title', e.target.value)}
            maxLength={120} placeholder="One line, for example: Why does my DP state fail on Q3?"
            className={inputCls}
          />
        </Field>

        <Field label={`Topics (up to ${MAX_TAGS})`} error={errors.tags}>
          <div className="flex flex-wrap gap-2">
            {TOPICS.map((t) => (
              <button
                key={t} type="button" aria-pressed={form.tags.includes(t)}
                onClick={() => toggleTag(t)}
                className={`${seg(form.tags.includes(t))} py-1 text-xs`}
              >
                {t}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Difficulty" error={errors.difficulty}>
          <div className="flex gap-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d} type="button" aria-pressed={form.difficulty === d}
                onClick={() => set('difficulty', d)}
                className={`${seg(form.difficulty === d)} ${form.difficulty === d ? '' : DIFFICULTY_STYLE[d]}`}
              >
                {d}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Who should answer?">
          <select
            value={form.askedTo} onChange={(e) => set('askedTo', e.target.value)}
            className="rounded-md border border-zinc-300 bg-transparent px-2.5 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
          >
            <option value="all" className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">Everyone</option>
            {members
              .filter((m) => m.id !== currentUserId)
              .map((m) => (
                <option key={m.id} value={m.id} className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                  @{m.name}
                </option>
              ))}
          </select>
        </Field>

        {submitError && <p className="text-sm text-rose-600 dark:text-rose-400">{submitError}</p>}

        <div className="flex items-center justify-between border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <button type="button" onClick={onClose} className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
            Cancel
          </button>
          <button
            type="submit" disabled={saving}
            className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? 'Saving...' : editing ? 'Save changes' : 'Post doubt'}
          </button>
        </div>
      </form>
    </div>
  );
}
