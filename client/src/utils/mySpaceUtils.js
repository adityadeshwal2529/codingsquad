export const SECTIONS = [
  { id: 'revision', label: 'Revision list' },
  { id: 'notes', label: 'My notes' },
  { id: 'meetings', label: 'Meeting notes' },
];

export const MAX_NOTE_LENGTH = 5000;
export const MAX_TITLE_LENGTH = 80;

export const TOPICS = [
  'Arrays', 'Strings', 'Hashing', 'Two pointers', 'Sliding window', 'Stack',
  'Binary search', 'Linked list', 'Trees', 'Graphs', 'Heap', 'Backtracking',
  'DP', 'Greedy', 'Math', 'Other',
];

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const SOURCE_LABELS = {
  potd: 'POTD',
  contest: 'Contest',
  doubt: 'Doubt',
  manual: 'Added by me',
};

// Same styling classes reused across My Space (accent comes from the indigo-* remap in index.css)
export const BTN_PRIMARY =
  'inline-flex items-center rounded-md bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-950';

export const BTN_GHOST =
  'inline-flex items-center rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100';

export const BTN_LINK =
  'text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline focus:outline-none focus-visible:underline';

export const INPUT =
  'w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-500';

export const DIFFICULTY_STYLE = {
  Easy: 'text-emerald-700 dark:text-emerald-400',
  Medium: 'text-amber-700 dark:text-amber-400',
  Hard: 'text-rose-700 dark:text-rose-400',
};

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function daysSince(iso) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

export function timeAgo(iso) {
  const d = daysSince(iso);
  if (d <= 0) return 'today';
  if (d === 1) return 'yesterday';
  return `${d} days ago`;
}

export function summarizeRevision(items) {
  const pending = items.filter((i) => !i.revised);
  const revisedThisWeek = items.filter(
    (i) => i.revised && i.revisedAt && daysSince(i.revisedAt) < 7
  ).length;
  const oldest = [...pending].sort(
    (a, b) => new Date(a.addedAt) - new Date(b.addedAt)
  )[0];
  return { pendingCount: pending.length, revisedThisWeek, oldest };
}

export function filterRevision(items, { status, topic, difficulty, source }) {
  return items
    .filter((i) => (status === 'pending' ? !i.revised : i.revised))
    .filter((i) => !topic || i.topics.includes(topic))
    .filter((i) => !difficulty || i.difficulty === difficulty)
    .filter((i) => !source || i.source === source)
    .sort((a, b) =>
      status === 'pending'
        ? new Date(a.addedAt) - new Date(b.addedAt)
        : new Date(b.revisedAt) - new Date(a.revisedAt)
    );
}

export function filterNotes(notes, { search, topic }) {
  const q = search.trim().toLowerCase();
  return notes
    .filter((n) => !topic || n.topic === topic)
    .filter(
      (n) =>
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q)
    )
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });
}