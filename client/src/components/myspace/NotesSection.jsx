import { useMemo, useState } from 'react';
import NoteForm from './NoteForm';
import {
  BTN_GHOST,
  BTN_PRIMARY,
  INPUT,
  TOPICS,
  filterNotes,
  timeAgo,
} from '../../utils/mySpaceUtils';

export default function NotesSection({ notes, onSave, onDelete, onPin }) {
  const [filters, setFilters] = useState({ search: '', topic: '' });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const visible = useMemo(() => filterNotes(notes, filters), [notes, filters]);

  const handleSave = async (data) => {
    await onSave(data);
    setShowForm(false);
    setEditingId(null);
  };

  return (
    <section>
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            My notes
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Private to you. POTD self notes show up here too.
          </p>
        </div>
        <button
          type="button"
          className={BTN_PRIMARY}
          onClick={() => {
            setEditingId(null);
            setShowForm((v) => !v);
          }}
        >
          {showForm ? 'Close' : 'New note'}
        </button>
      </header>

      {showForm && (
        <NoteForm onSave={handleSave} onCancel={() => setShowForm(false)} />
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <input
          className={`${INPUT} !w-64`}
          placeholder="Search notes"
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          aria-label="Search notes"
        />
        <select
          className={`${INPUT} !w-auto`}
          value={filters.topic}
          onChange={(e) => setFilters((f) => ({ ...f, topic: e.target.value }))}
          aria-label="Filter by topic"
        >
          <option value="">All topics</option>
          {TOPICS.map((t) => (
            <option key={t} value={t} className="text-slate-900">
              {t}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <p className="mt-10 text-sm text-slate-500 dark:text-slate-400">
          {notes.length === 0
            ? 'No notes yet. Write one, or save a self note while submitting a POTD.'
            : 'No notes match your search.'}
        </p>
      ) : (
        <ul className="mt-4">
          {visible.map((note) =>
            editingId === note.id ? (
              <li key={note.id}>
                <NoteForm
                  initial={note}
                  onSave={handleSave}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            ) : (
              <li
                key={note.id}
                className="border-b border-slate-200 py-4 dark:border-slate-800"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 dark:text-slate-100">
                      {note.pinned && (
                        <span className="mr-2 text-xs font-medium uppercase tracking-wide text-indigo-600">
                          Pinned
                        </span>
                      )}
                      {note.title}
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {note.topic}
                      {note.fromPotd && ' · From POTD'} · updated {timeAgo(note.updatedAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" className={BTN_GHOST} onClick={() => onPin(note.id)}>
                      {note.pinned ? 'Unpin' : 'Pin'}
                    </button>
                    <button
                      type="button"
                      className={BTN_GHOST}
                      onClick={() => {
                        setShowForm(false);
                        setEditingId(note.id);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={BTN_GHOST}
                      onClick={() => {
                        if (window.confirm('Delete this note?')) onDelete(note.id);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <pre className="mt-3 whitespace-pre-wrap font-mono text-sm text-slate-700 dark:text-slate-300">
                  {note.body}
                </pre>
              </li>
            )
          )}
        </ul>
      )}
    </section>
  );
}