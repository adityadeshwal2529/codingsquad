// Mock data only. Delete this file when the real backend is ready.
import { DAY, HOUR, MIN } from "./contestTime";
import { POSTMORTEM_WINDOW_HOURS, STUCK_REASONS, PRACTISE_TAGS } from "./contestConfig";

export const ME = "me";

export const MEMBERS = [
  { id: "me", name: "Aadi", initials: "AD", skill: 0 },
  { id: "riya", name: "Riya", initials: "RS", skill: 0.2 },
  { id: "kunal", name: "Kunal", initials: "KM", skill: 0.1 },
  { id: "harsh", name: "Harsh", initials: "HV", skill: -0.05 },
  { id: "sneha", name: "Sneha", initials: "SN", skill: -0.15 },
  { id: "tanvi", name: "Tanvi", initials: "TJ", skill: -0.1 },
];

const DIFF = ["Easy", "Medium", "Medium", "Hard"];
const TITLES = [
  "Maximum Subarray Cost", "Count Valid Pairs", "Minimum Swaps to Sort", "Longest Balanced Segment",
  "Grid Path With Limits", "Smallest Missing Value", "Divisible Sum Queries", "Merge Intervals With Gaps",
  "Tree Distance Sum", "Binary String Cost", "Frequency Tie Breaker", "Stable Array Partition",
];
const NOTES = [
  "Thought of sliding window but dropped it after reading the constraints.",
  "Brute force passed the samples and timed out on the rest.",
  "Spent too long on Q3 and never opened this one.",
  "Edge case with an empty range broke my solution.",
];
const WENT = [
  "Q1 and Q2 were done quickly, no panic.",
  "Read all four questions first and picked a good order.",
  "Stayed calm after a wrong submission.",
  "Got Q3 on the first try.",
];

const DURATION = 90 * MIN;
const WEEKLY_ANCHOR = { start: Date.UTC(2026, 10, 8, 2, 30), number: 527 };
const BIWEEKLY_ANCHOR = { start: Date.UTC(2026, 10, 14, 14, 30), number: 193 };
const P_SOLVE = [0.95, 0.8, 0.5, 0.15];
const BASE_MIN = [8, 22, 50, 80];

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeQuestions(start) {
  const r = rng(Math.floor(start / MIN) + 5);
  const pool = [...TITLES];
  return DIFF.map((diff) => ({ title: pool.splice(Math.floor(r() * pool.length), 1)[0], diff }));
}

function makeGoing(start) {
  const r = rng(Math.floor(start / MIN));
  return MEMBERS.filter((m) => m.id !== ME && r() < 0.5).map((m) => m.id);
}

export function buildContests(now) {
  const list = [];
  const kw = Math.floor((now - WEEKLY_ANCHOR.start) / (7 * DAY));
  for (let k = kw - 12; k <= kw + 8; k++) {
    const start = WEEKLY_ANCHOR.start + k * 7 * DAY;
    const number = WEEKLY_ANCHOR.number + k;
    list.push({ id: `w${number}`, type: "weekly", name: `Weekly Contest ${number}`, start, end: start + DURATION, questions: makeQuestions(start), going: makeGoing(start) });
  }
  const kb = Math.floor((now - BIWEEKLY_ANCHOR.start) / (14 * DAY));
  for (let k = kb - 6; k <= kb + 4; k++) {
    const start = BIWEEKLY_ANCHOR.start + k * 14 * DAY;
    const number = BIWEEKLY_ANCHOR.number + k;
    list.push({ id: `b${number}`, type: "biweekly", name: `Biweekly Contest ${number}`, start, end: start + DURATION, questions: makeQuestions(start), going: makeGoing(start) });
  }
  return list.sort((a, b) => a.start - b.start);
}

function mockResult(c, m, idx, now, force) {
  const r = rng(Math.floor(c.start / MIN) + idx * 101);
  const roll = r();
  if (!force && roll > (m.id === ME ? 0.92 : 0.82)) return { took: false };
  const times = P_SOLVE.map((p, i) => {
    const solved = r() < Math.min(0.98, Math.max(0.02, p + m.skill));
    const t = Math.min(89, Math.round(BASE_MIN[i] * (0.6 + r() * 0.9)));
    return solved ? t : null;
  });
  const done = times.filter((t) => t !== null);
  const solved = done.length;
  const finish = solved ? Math.max(...done) : null;
  const rank = Math.round(250 + (4 - solved) * 7000 * (0.6 + r() * 0.8) + (finish || 90) * 25 * r());
  const total = 22000 + Math.round(r() * 8000);
  const rating = Math.round(1500 + m.skill * 1200 + (r() - 0.5) * 80);
  const change = Math.round((solved - 2) * 14 + (r() - 0.5) * 24);
  // LeetCode updates ratings a few hours after the contest, so it can be null for a while.
  return { took: true, solved, finish, rank, total, rating, change: now < c.end + 6 * HOUR ? null : change, _times: times };
}

export function buildResults(contests, now) {
  const done = contests.filter((c) => c.end <= now);
  const latestId = done[done.length - 1]?.id;
  const out = {};
  done.forEach((c) => {
    out[c.id] = {};
    MEMBERS.forEach((m, idx) => {
      out[c.id][m.id] = mockResult(c, m, idx, now, m.id === ME && c.id === latestId);
    });
  });
  return out;
}

export function seedPostMortems(contests, results, now) {
  const done = contests.filter((c) => c.end <= now);
  const latestId = done[done.length - 1]?.id;
  const out = {};
  done.forEach((c) => {
    out[c.id] = {};
    MEMBERS.forEach((m, idx) => {
      const a = results[c.id][m.id];
      if (!a.took) return;
      const r = rng(Math.floor(c.start / MIN) * 3 + idx * 7);
      const missing = c.id === latestId ? m.id === ME || m.id === "harsh" : r() < 0.15;
      if (missing) return;
      const postedAt = c.end + HOUR * (0.5 + r() * 3);
      out[c.id][m.id] = {
        questions: a._times.map((t) => ({
          solved: t !== null,
          minutes: t,
          stuck: t === null ? STUCK_REASONS[Math.floor(r() * STUCK_REASONS.length)] : "",
          note: t === null && r() < 0.6 ? NOTES[Math.floor(r() * NOTES.length)] : "",
          revise: t === null,
        })),
        went: WENT[Math.floor(r() * WENT.length)],
        practise: [PRACTISE_TAGS[Math.floor(r() * PRACTISE_TAGS.length)]],
        practiseNote: "",
        postedAt,
        late: postedAt > c.end + POSTMORTEM_WINDOW_HOURS * HOUR,
      };
    });
  });
  return out;
}