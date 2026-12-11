export const SOURCES = [
  { value: 'potd', label: 'POTD' },
  { value: 'contest', label: 'Contest' },
  { value: 'other', label: 'Other problem' },
  { value: 'general', label: 'General concept' },
];
export const SOURCE_LABEL = Object.fromEntries(SOURCES.map((s) => [s.value, s.label]));

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
export const DIFFICULTY_STYLE = {
  Easy: 'text-emerald-600 dark:text-emerald-400',
  Medium: 'text-orange-600 dark:text-orange-400',
  Hard: 'text-rose-600 dark:text-rose-400',
};

export const QUESTIONS = ['Q1', 'Q2', 'Q3', 'Q4'];
export const QUESTION_DIFFICULTY = { Q1: 'Easy', Q2: 'Medium', Q3: 'Medium', Q4: 'Hard' };

export const TOPICS = [
  'Arrays', 'Strings', 'Hashing', 'Two Pointers', 'Sliding Window', 'Binary Search',
  'Linked List', 'Stack/Queue', 'Trees', 'Graphs', 'DP', 'Greedy', 'Backtracking',
  'Heap', 'Math', 'Bit Manipulation',
];
export const MAX_TAGS = 3;

export const DURATIONS = [
  { value: 'all', label: 'All time' },
  { value: 'this-week', label: 'This week' },
  { value: 'last-week', label: 'Last week' },
  { value: 'this-month', label: 'This month' },
];

export const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'needs-help', label: 'Needs help first' },
  { value: 'most-replies', label: 'Most replies' },
];