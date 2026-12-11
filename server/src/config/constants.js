// Developer-only cap. Never exposed in API responses or messages (the UI shows only the member count).
export const MAX_TEAM_MEMBERS = 15;
export const INVITE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O, 1/I (same as the frontend)
export const INVITE_LENGTH = 8;

// Scoring (editable): points per problem solved in the week + bonuses
export const SCORING = {
  easy: 1,
  medium: 3,
  hard: 5,
  potdBonus: 2, // per POTD solved day
  contestBonus: 5, // per contest participated
  minActiveDaysForLast: 4,
};

export const LEAVE = {
  maxDaysPerMonth: 3,
  voteWindowHours: 48,
  maxTeamLeaveDays: 14,
};

export const REFRESH_COOLDOWN_MS = 10 * 60 * 1000;
export const PLATFORMS = ["leetcode", "codeforces", "codechef", "github"];

// Doubt tag -> LeetCode tag slug
export const TAG_ALIASES = {
  dp: "dynamic-programming",
  graphs: "graph",
  trees: "tree",
  arrays: "array",
  strings: "string",
  heap: "heap-priority-queue",
  "priority queue": "heap-priority-queue",
  "binary search": "binary-search",
  "linked list": "linked-list",
  "bit manipulation": "bit-manipulation",
  "two pointers": "two-pointers",
  "sliding window": "sliding-window",
  "hash table": "hash-table",
  "binary tree": "binary-tree",
};

export function normalizeTag(tag) {
  const t = String(tag || "").trim().toLowerCase();
  return TAG_ALIASES[t] || t.replace(/\s+/g, "-");
}

export const BADGES = {
  solved_50: { title: "50 Solved", description: "Solved 50 problems on LeetCode" },
  solved_100: { title: "100 Solved", description: "Solved 100 problems on LeetCode" },
  solved_250: { title: "250 Solved", description: "Solved 250 problems on LeetCode" },
  potd_streak_7: { title: "7-Day POTD Streak", description: "Solved POTD 7 days in a row" },
  potd_streak_30: { title: "30-Day POTD Streak", description: "Solved POTD 30 days in a row" },
  first_contest: { title: "First Contest", description: "Took part in a contest" },
  contests_5: { title: "Contest Regular", description: "Took part in 5 contests" },
  helpful_5: { title: "Helpful Hand", description: "5 of your answers were accepted" },
  weekly_goal_4: { title: "Goal Getter", description: "Hit your weekly goal 4 weeks in a row" },
};

export const PENALTY_SUGGESTIONS = [
  "Explain a problem to the team",
  "Write the next meeting notes",
  "Host the next meeting",
  "Solve a penalty problem chosen by the team within 48 hours",
  "Buy chai or samosa for the team",
  "Write a contest post-mortem first",
];

// ---------- POTD ----------
export const POTD_STATUS = { SOLVED: "solved", SOLVED_HINT: "solved_hint", SAW_SOLUTION: "saw_solution", NOT_SOLVED: "not_solved" };
export const DONE_STATUSES = ["solved", "solved_hint"]; // count for streaks and solved counts
export const REVISION_STATUSES = ["saw_solution", "not_solved"]; // land in the revision list automatically

// ---------- Topics ----------
// Leaderboard / filter topics (same list as the frontend)
export const TOPIC_LIST = ["Arrays", "Strings", "DP", "Graphs", "Trees", "Binary Search", "Greedy", "Stack", "Heap"];

// LeetCode tag name -> our topic name
export const LEETCODE_TAG_TO_TOPIC = {
  Array: "Arrays",
  String: "Strings",
  "Dynamic Programming": "DP",
  Graph: "Graphs",
  "Breadth-First Search": "Graphs",
  "Depth-First Search": "Graphs",
  Tree: "Trees",
  "Binary Tree": "Trees",
  "Binary Search Tree": "Trees",
  "Binary Search": "Binary Search",
  Greedy: "Greedy",
  Stack: "Stack",
  "Monotonic Stack": "Stack",
  "Heap (Priority Queue)": "Heap",
  Backtracking: "Backtracking",
};

// Dashboard "topic strength" topics -> LeetCode tag slugs
export const DASHBOARD_TOPICS = {
  Arrays: ["array"],
  Strings: ["string"],
  DP: ["dynamic-programming"],
  Graphs: ["graph"],
  Trees: ["tree", "binary-tree"],
  "Binary Search": ["binary-search"],
  Greedy: ["greedy"],
  Backtracking: ["backtracking"],
};

export const POSTMORTEM_WINDOW_HOURS = 2; // same number as the frontend
export const CONTEST_POINTS = [3, 4, 5, 6]; // LeetCode contest question points
export const DEFAULT_CONTEST_DIFFS = ["Easy", "Medium", "Medium", "Hard"];
