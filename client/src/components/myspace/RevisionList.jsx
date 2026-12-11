import { useMemo, useState } from 'react';
import {
  BTN_GHOST,
  BTN_LINK,
  BTN_PRIMARY,
  DIFFICULTIES,
  DIFFICULTY_STYLE,
  INPUT,
  SOURCE_LABELS,
  TOPICS,
  filterRevision,
  summarizeRevision,
  timeAgo,
} from '../../utils/mySpaceUtils';

const emptyForm = { title: '', url: '', topic: '', difficulty: 'Medium' };

export default function RevisionList({ items, onMarkRevised, onAdd }) {
  const [filters, setFilters] = useState({
    status: 'pending',
    topic: '',
    difficulty: '',
    source: '',
  });
  const [choosingId, setChoosingId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);

  const summary = useMemo(() => summarizeRevision(items), [items]);
  const visible = useMemo(() => filterRevision(items, filters), [items, filters]);

  const setFilter = (key) => (e) =>
    setFilters((f) => ({ ...f, [key]: e.target.value }));

  const handleRevised = async (id, stillStuck) => {
    setBusy(true);
    await onMarkRevised(id, stillStuck);
    setChoosingId(null);
    setBusy(false);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setBusy(true);
    await onAdd({ ...form, title: form.title.trim() });
    setForm(emptyForm);
    setShowAdd(false);
    setBusy(false);
  };

  return (
    <section>
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Revision list
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {summary.pendingCount} pending · {summary.revisedThisWeek} revised this week
          </p>
        </div>
        <button
          type="button"
          className={BTN_PRIMARY}
          onClick={() => setShowAdd((v) => !v)}
        >
          {showAdd ? 'Close' : 'Add problem'}
        </button>
      </header>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="mt-5 grid grid-cols-2 gap-3 border-b border-slate-200 pb-5 dark:border-slate-800"
        >
          <input
            className={`${INPUT} col-span-2`}
            placeholder="Problem name"
            value={form.title}
            maxLength={120}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <input
            className={`${INPUT} col-span-2`}
            placeholder="LeetCode link (optional)"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
          />
          <select
            className={INPUT}
            value={form.topic}
            onChange={(e) => setForm({ ...form, topic: e.target.value })}
            aria-label="Topic"
          >
            <option value="">Topic</option>
            {TOPICS.map((t) => (
              <option key={t} value={t} className="text-slate-900">
                {t}
              </option>
            ))}
          </select>
          <select
            className={INPUT}
            value={form.difficulty}
            onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            aria-label="Difficulty"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d} className="text-slate-900">
                {d}
              </option>
            ))}
          </select>
          <div className="col-span-2 flex justify-end">
            <button type="submit" className={BTN_PRIMARY} disabled={busy}>
              Add to revision list
            </button>
          </div>
        </form>
      )}

      {summary.oldest && filters.status === 'pending' && (
        <p className="mt-5 text-sm text-slate-600 dark:text-slate-300">
          <span className="font-medium text-indigo-600">Revise next:</span>{' '}
          {summary.oldest.title}
          <span className="text-slate-500 dark:text-slate-400">
            {' '}
            (waiting since {timeAgo(summary.oldest.addedAt)})
          </span>
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="flex rounded-md border border-slate-300 p-0.5 dark:border-slate-700">
          {['pending', 'revised'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, status: s }))}
              className={`rounded px-3 py-1 text-sm font-medium capitalize transition-colors ${
                filters.status === s
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <select
          className={`${INPUT} !w-auto`}
          value={filters.topic}
          onChange={setFilter('topic')}
          aria-label="Filter by topic"
        >
          <option value="">All topics</option>
          {TOPICS.map((t) => (
            <option key={t} value={t} className="text-slate-900">
              {t}
            </option>
          ))}
        </select>
        <select
          className={`${INPUT} !w-auto`}
          value={filters.difficulty}
          onChange={setFilter('difficulty')}
          aria-label="Filter by difficulty"
        >
          <option value="">All difficulty</option>
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d} className="text-slate-900">
              {d}
            </option>
          ))}
        </select>
        <select
          className={`${INPUT} !w-auto`}
          value={filters.source}
          onChange={setFilter('source')}
          aria-label="Filter by source"
        >
          <option value="">All sources</option>
          {Object.entries(SOURCE_LABELS).map(([k, v]) => (
            <option key={k} value={k} className="text-slate-900">
              {v}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <p className="mt-10 text-sm text-slate-500 dark:text-slate-400">
          {filters.status === 'pending'
            ? 'Nothing pending here. Problems you get stuck on in POTD or contests will show up on their own.'
            : 'No revised problems match these filters yet.'}
        </p>
      ) : (
        <ul className="mt-4">
          {visible.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-6 border-b border-slate-200 py-4 dark:border-slate-800"
            >
              <div className="min-w-0">
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {item.title}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  <span className={`font-medium ${DIFFICULTY_STYLE[item.difficulty]}`}>
                    {item.difficulty}
                  </span>
                  {item.topics.length > 0 && ` · ${item.topics.join(', ')}`}
                  {` · ${SOURCE_LABELS[item.source]}`}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {item.reason} · {item.revised ? `revised ${timeAgo(item.revisedAt)}` : `added ${timeAgo(item.addedAt)}`}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className={BTN_LINK}
                  >
                    Open on LeetCode
                  </a>
                )}
                {!item.revised &&
                  (choosingId === item.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        className={BTN_PRIMARY}
                        disabled={busy}
                        onClick={() => handleRevised(item.id, false)}
                      >
                        Solved easily
                      </button>
                      <button
                        type="button"
                        className={BTN_GHOST}
                        disabled={busy}
                        onClick={() => handleRevised(item.id, true)}
                      >
                        Still stuck
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className={BTN_GHOST}
                      onClick={() => setChoosingId(item.id)}
                    >
                      Mark revised
                    </button>
                  ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}