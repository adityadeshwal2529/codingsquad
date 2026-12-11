// Constants and small helpers for the Leaderboard page.

import { CURRENT_USER_ID } from '../api/_me.js';
export { CURRENT_USER_ID };

export const TABS = [
  { id: 'contest', label: 'Contest' },
  { id: 'questions', label: 'Questions solved' },
  { id: 'doubts', label: 'Doubts' },
];

export const TIME_RANGES = [
  { id: 'this-week', label: 'This week' },
  { id: 'last-week', label: 'Last week' },
  { id: '4-weeks', label: 'Last 4 weeks' },
  { id: '8-weeks', label: 'Last 8 weeks' },
  { id: 'all', label: 'All time' },
];

export const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

export const TOPIC_LIST = [
  'Arrays',
  'Strings',
  'DP',
  'Graphs',
  'Trees',
  'Binary Search',
  'Greedy',
  'Stack',
  'Heap',
];
export const TOPICS = ['All', ...TOPIC_LIST];

export const SOURCES = [
  { id: 'all', label: 'All sources' },
  { id: 'potd', label: 'POTD' },
  { id: 'contest', label: 'Contest' },
  { id: 'practice', label: 'Practice' },
];

export const ACCENT = '#059669';
export const ACCENT_SOFT = '#6ee7b7';
export const MEMBER_COLORS = [
  '#059669',
  '#d97706',
  '#e11d48',
  '#0891b2',
  '#7c3aed',
  '#65a30d',
  '#475569',
  '#db2777',
];
export const DIFF_COLORS = { easy: '#65a30d', medium: '#d97706', hard: '#e11d48' };
export const MUTED = '#94a3b8';

export const toOptions = (list) => list.map((v) => ({ value: v, label: v }));

// Filter definitions shared by the "Questions solved" and "Doubts" tabs.
export const FILTER_DEFS = [
  {
    key: 'range',
    label: 'Time range',
    options: TIME_RANGES.map((t) => ({ value: t.id, label: t.label })),
  },
  { key: 'difficulty', label: 'Difficulty', options: toOptions(DIFFICULTIES) },
  { key: 'topic', label: 'Topic', options: toOptions(TOPICS) },
  {
    key: 'source',
    label: 'Source',
    options: SOURCES.map((s) => ({ value: s.id, label: s.label })),
  },
];

export const DEFAULT_FILTERS = {
  range: 'this-week',
  difficulty: 'All',
  topic: 'All',
  source: 'all',
};

export const sumDifficulty = (t) => t.easy + t.medium + t.hard;

export const displayName = (m) => (m.id === CURRENT_USER_ID ? `${m.name} (You)` : m.name);

export const memberColor = (members, id) => {
  const i = members.findIndex((m) => m.id === id);
  return MEMBER_COLORS[(i < 0 ? 0 : i) % MEMBER_COLORS.length];
};

// Top 3 for the podium in the side box, depending on the active tab.
export function getPodium(tab, data) {
  if (!data?.rows?.length) return [];
  let rows = data.rows;
  let valueOf;

  if (tab === 'contest') {
    rows = [...rows].sort((a, b) => a.teamRank - b.teamRank);
    valueOf = (r) => `${r.score} pts`;
  } else if (tab === 'questions') {
    rows = [...rows].sort((a, b) => b.total - a.total);
    valueOf = (r) => `${r.total} solved`;
  } else {
    rows = [...rows].sort((a, b) => b.solved - a.solved);
    valueOf = (r) => `${r.solved} solved`;
  }

  return rows.slice(0, 3).map((r) => ({ id: r.id, name: displayName(r), value: valueOf(r) }));
}