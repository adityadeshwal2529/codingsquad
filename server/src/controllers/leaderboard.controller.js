import { CONTEST_POINTS, TOPIC_LIST } from "../config/constants.js";
import { Contest, ContestResult } from "../models/Contest.js";
import { Doubt } from "../models/Doubt.js";
import { PlatformData, PlatformSnapshot } from "../models/Platform.js";
import { PostMortem } from "../models/Practice.js";
import { SolvedProblem } from "../models/Solved.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { addDays, dateKey, weekStartKey } from "../utils/ist.js";
import { getTeamMembers } from "../services/membership.js";
import { computePoints } from "../services/scoring.js";
import { weekStats } from "../services/leaderboard.js";
import { potdStreaks } from "../services/streaks.js";

const labelOf = (key) => new Date(`${key}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const sum = (t) => t.easy + t.medium + t.hard;
const zero = () => ({ easy: 0, medium: 0, hard: 0 });
const DIFFS = ["easy", "medium", "hard"];

// ---------- filters (same names and values as the frontend) ----------
const RANGES = ["this-week", "last-week", "4-weeks", "8-weeks", "all"];
const SOURCES = ["all", "potd", "contest", "practice"];
const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];

function readFilters(q) {
  const f = {
    range: RANGES.includes(q.range) ? q.range : "this-week",
    source: SOURCES.includes(q.source) ? q.source : "all",
    topic: q.topic === "All" || TOPIC_LIST.includes(q.topic) ? q.topic : "All",
    difficulty: DIFFICULTIES.includes(q.difficulty) ? q.difficulty : "All",
  };
  if (q.topic && f.topic === "All" && q.topic !== "All") throw new AppError("Unknown topic", 400);
  return f;
}

// Date window for a time range (dates are IST day keys)
function bounds(range) {
  const cur = weekStartKey();
  const end = addDays(cur, 6);
  if (range === "last-week") return { from: addDays(cur, -7), to: addDays(cur, -1) };
  if (range === "4-weeks") return { from: addDays(cur, -21), to: end };
  if (range === "8-weeks") return { from: addDays(cur, -49), to: end };
  if (range === "all") return { from: "0000-01-01", to: end };
  return { from: cur, to: end };
}

const LB_TOPIC_SLUGS = {
  Arrays: ["array"],
  Strings: ["string"],
  DP: ["dynamic-programming"],
  Graphs: ["graph"],
  Trees: ["tree", "binary-tree"],
  "Binary Search": ["binary-search"],
  Greedy: ["greedy"],
  Stack: ["stack"],
  Heap: ["heap-priority-queue"],
};

// ---------- questions solved ----------
async function loadQuestionData(ids) {
  const [snaps, solved, datas] = await Promise.all([
    PlatformSnapshot.find({ userId: { $in: ids }, platform: "leetcode" }).select("userId date solved").sort({ date: 1 }).lean(),
    SolvedProblem.find({ userId: { $in: ids } }).lean(),
    PlatformData.find({ userId: { $in: ids }, platform: "leetcode" }).select("userId latest.topicCounts").lean(),
  ]);
  const group = (list) => {
    const m = new Map();
    for (const x of list) {
      const k = String(x.userId);
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(x);
    }
    return m;
  };
  return { snaps: group(snaps), solved: group(solved), topicCounts: new Map(datas.map((d) => [String(d.userId), d.latest?.topicCounts || {}])) };
}

// Solved per difficulty from the daily snapshots (includes history from before the member joined)
function snapshotCounts(list, b) {
  const upto = list.filter((s) => s.date <= b.to);
  if (!upto.length) return zero();
  const end = upto[upto.length - 1];
  if (b.from === "0000-01-01") return { easy: end.solved.easy, medium: end.solved.medium, hard: end.solved.hard };
  const before = upto.filter((s) => s.date < b.from);
  const base = before.length ? before[before.length - 1] : upto[0];
  return Object.fromEntries(DIFFS.map((d) => [d, Math.max(0, (end.solved[d] || 0) - (base.solved[d] || 0))]));
}

// From the tracked problems (has topic and source)
function trackerTally(items, f, b) {
  const total = zero();
  const byTopic = {};
  for (const p of items) {
    const day = dateKey(p.solvedAt);
    if (day < b.from || day > b.to) continue;
    if (f.source !== "all" && p.source !== f.source) continue;
    if (f.difficulty !== "All" && p.difficulty !== f.difficulty.toLowerCase()) continue;
    for (const t of p.topics) {
      byTopic[t] ??= zero();
      byTopic[t][p.difficulty]++;
    }
    if (f.topic === "All" || p.topics.includes(f.topic)) total[p.difficulty]++;
  }
  return { total, byTopic };
}

function tallyUser(data, uid, f) {
  const b = bounds(f.range);
  const tracked = trackerTally(data.solved.get(uid) || [], f, b);
  let total = tracked.total;
  // Without topic or source filter the snapshots are more complete than the tracker
  if (f.topic === "All" && f.source === "all") {
    const sc = snapshotCounts(data.snaps.get(uid) || [], b);
    total = Object.fromEntries(DIFFS.map((d) => [d, f.difficulty === "All" || f.difficulty.toLowerCase() === d ? sc[d] : 0]));
  }
  return { total, byTopic: tracked.byTopic };
}

// GET /api/leaderboard/members
export const teamMembers = asyncHandler(async (req, res) => {
  const list = await getTeamMembers(req.teamId);
  res.json(list.map((m) => ({ id: String(m.userId), name: m.user.name })));
});

// GET /api/leaderboard/questions?range=&source=&topic=&difficulty=
export const questionsBoard = asyncHandler(async (req, res) => {
  const f = readFilters(req.query);
  const members = await getTeamMembers(req.teamId);
  const data = await loadQuestionData(members.map((m) => m.userId));
  const mid = (m) => String(m.userId);

  const rows = members
    .map((m) => {
      const { total } = tallyUser(data, mid(m), f);
      return { id: mid(m), name: m.user.name, ...total, total: sum(total) };
    })
    .sort((a, b) => b.total - a.total || b.hard - a.hard)
    .map((r, i) => ({ ...r, rank: i + 1 }));

  // This week vs last week (uses the difficulty, topic and source filters, not the time range)
  const weekly = members.map((m) => {
    const thisWeek = sum(tallyUser(data, mid(m), { ...f, range: "this-week" }).total);
    const lastWeek = sum(tallyUser(data, mid(m), { ...f, range: "last-week" }).total);
    return { id: mid(m), name: m.user.name, thisWeek, lastWeek, delta: thisWeek - lastWeek };
  });

  // Topic heatmap ignores the topic filter (the page dims the other topics)
  const heatFilter = { ...f, topic: "All" };
  const useTotals = f.range === "all" && f.source === "all" && f.difficulty === "All";
  const cells = members.map((m) => {
    const counts = {};
    if (useTotals) {
      const tc = data.topicCounts.get(mid(m)) || {};
      for (const t of TOPIC_LIST) counts[t] = LB_TOPIC_SLUGS[t].reduce((s, slug) => s + (tc[slug] || 0), 0);
    } else {
      const { byTopic } = tallyUser(data, mid(m), heatFilter);
      for (const t of TOPIC_LIST) counts[t] = byTopic[t] ? sum(byTopic[t]) : 0;
    }
    return { id: mid(m), name: m.user.name, counts };
  });
  const max = Math.max(1, ...cells.flatMap((c) => Object.values(c.counts)));

  res.json({ rows, weekly, heat: { topics: TOPIC_LIST, cells, max } });
});

// ---------- doubts ----------
const SOURCE_TO_DOUBT = { potd: ["potd"], contest: ["contest"], practice: ["other", "general"] };

function doubtMatches(d, f) {
  if (f.source !== "all" && !SOURCE_TO_DOUBT[f.source].includes(d.source)) return false;
  if (f.difficulty !== "All" && d.difficulty !== f.difficulty) return false;
  if (f.topic !== "All" && !d.tags.some((t) => t.toLowerCase() === f.topic.toLowerCase())) return false;
  return true;
}
const inWindow = (date, b) => {
  const k = dateKey(new Date(date));
  return k >= b.from && k <= b.to;
};

// GET /api/leaderboard/doubts?range=&source=&topic=&difficulty=
export const doubtsBoard = asyncHandler(async (req, res) => {
  const f = readFilters(req.query);
  const b = bounds(f.range);
  const [members, doubts] = await Promise.all([getTeamMembers(req.teamId), Doubt.find({ teamId: req.teamId }).limit(3000).lean()]);

  const filtered = doubts.filter((d) => doubtMatches(d, f));
  const asked = filtered.filter((d) => inWindow(d.createdAt, b));
  const solvedOf = (d) => d.status === "solved" && d.acceptedReplyAuthorId;
  const solved = filtered.filter((d) => solvedOf(d) && inWindow(d.solvedAt || d.updatedAt, b));

  const rows = members
    .map((m) => ({
      id: String(m.userId),
      name: m.user.name,
      solved: solved.filter((d) => String(d.acceptedReplyAuthorId) === String(m.userId)).length,
      asked: asked.filter((d) => String(d.authorId) === String(m.userId)).length,
    }))
    .sort((a, b2) => b2.solved - a.solved || a.asked - b2.asked)
    .map((r, i) => ({ ...r, rank: i + 1 }));

  const topics = TOPIC_LIST.map((topic) => ({
    topic,
    count: asked.filter((d) => d.tags.some((t) => t.toLowerCase() === topic.toLowerCase())).length,
  })).filter((t) => t.count > 0);

  // Doubts solved per week, last 8 weeks (the range filter does not apply here)
  const cur = weekStartKey();
  const points = Array.from({ length: 8 }, (_, k) => {
    const ws = addDays(cur, -7 * (7 - k));
    const week = { from: ws, to: addDays(ws, 6) };
    const row = { label: labelOf(ws) };
    for (const m of members) {
      row[String(m.userId)] = filtered.filter((d) => solvedOf(d) && String(d.acceptedReplyAuthorId) === String(m.userId) && inWindow(d.solvedAt || d.updatedAt, week)).length;
    }
    return row;
  });

  res.json({ rows, topics, trend: { points } });
});

// ---------- contests ----------
const contestMeta = (c) => ({ id: String(c._id), name: c.name, date: c.startTime.toISOString(), dateLabel: labelOf(dateKey(c.startTime)) });

// Contests in which at least one team member took part (latest first)
async function recentContests(ids, n = 8) {
  const results = await ContestResult.find({ userId: { $in: ids } }).select("contestId").lean();
  const cids = [...new Set(results.map((r) => String(r.contestId)))];
  return Contest.find({ _id: { $in: cids }, startTime: { $lte: new Date() } }).sort({ startTime: -1 }).limit(n).lean();
}

// Team ranking of one contest. Question ticks come from the post-mortems when they exist;
// otherwise the first N questions are marked solved (N = problems solved on LeetCode).
async function buildBoard(contest, members, teamId) {
  const ids = members.map((m) => m.userId);
  const [results, pms] = await Promise.all([ContestResult.find({ contestId: contest._id, userId: { $in: ids } }).lean(), PostMortem.find({ contestId: contest._id, teamId }).lean()]);

  const rows = [];
  const absent = [];
  for (const m of members) {
    const r = results.find((x) => String(x.userId) === String(m.userId));
    if (!r) {
      absent.push(m.user.name);
      continue;
    }
    const pm = pms.find((x) => String(x.userId) === String(m.userId));
    const questions = CONTEST_POINTS.map((_, i) => {
      const q = pm?.questions?.[i];
      return q ? { solved: Boolean(q.solved), time: q.solved ? q.minutes ?? null : null } : { solved: i < (r.problemsSolved || 0), time: null };
    });
    rows.push({
      id: String(m.userId),
      name: m.user.name,
      questions,
      score: questions.reduce((s, q, i) => s + (q.solved ? CONTEST_POINTS[i] : 0), 0),
      globalRank: r.rank ?? Number.MAX_SAFE_INTEGER,
    });
  }
  rows.sort((a, b) => a.globalRank - b.globalRank);
  return { rows: rows.map((row, i) => ({ ...row, teamRank: i + 1 })), absent };
}

// GET /api/leaderboard/contests
export const contestList = asyncHandler(async (req, res) => {
  const members = await getTeamMembers(req.teamId);
  res.json((await recentContests(members.map((m) => m.userId))).map(contestMeta));
});

// GET /api/leaderboard/contests/:id
export const contestBoard = asyncHandler(async (req, res) => {
  const contest = await Contest.findById(req.params.id).lean();
  if (!contest) throw new AppError("Contest not found", 404);
  const members = await getTeamMembers(req.teamId);
  const { rows, absent } = await buildBoard(contest, members, req.teamId);
  res.json({ contest: contestMeta(contest), points: CONTEST_POINTS, rows, absent });
});

// GET /api/leaderboard/contest-trend  (team rank per contest, oldest first)
export const contestTrend = asyncHandler(async (req, res) => {
  const members = await getTeamMembers(req.teamId);
  const contests = (await recentContests(members.map((m) => m.userId))).reverse();
  const points = [];
  for (const c of contests) {
    const { rows } = await buildBoard(c, members, req.teamId);
    const row = { label: contestMeta(c).dateLabel };
    for (const m of members) row[String(m.userId)] = rows.find((r) => r.id === String(m.userId))?.teamRank ?? null;
    points.push(row);
  }
  res.json({ points });
});

// ---------- overall weekly rank, highlights, comparison ----------
async function weeklyRanks(teamId, ids, names, weekKey) {
  const { byUser } = await weekStats(teamId, weekKey, ids);
  const scored = ids.map((id) => ({ id: String(id), name: names.get(String(id)), points: computePoints(byUser.get(String(id))), stats: byUser.get(String(id)) }));
  scored.sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  const rank = {};
  scored.forEach((s, i) => (rank[s.id] = i + 1));
  return { rank, scored };
}

// GET /api/leaderboard/rank-history  (8 weeks)
export const rankHistory = asyncHandler(async (req, res) => {
  const members = await getTeamMembers(req.teamId);
  const ids = members.map((m) => m.userId);
  const names = new Map(members.map((m) => [String(m.userId), m.user.name]));
  const cur = weekStartKey();

  const points = [];
  for (let k = 7; k >= 0; k--) {
    const ws = addDays(cur, -7 * k);
    const { rank } = await weeklyRanks(req.teamId, ids, names, ws);
    points.push({ label: labelOf(ws), ...rank });
  }
  res.json({ points });
});

const best = (list) => list.reduce((a, b) => (b.v > a.v ? b : a), list[0]);

// GET /api/leaderboard/highlights
export const highlights = asyncHandler(async (req, res) => {
  const members = await getTeamMembers(req.teamId);
  const ids = members.map((m) => m.userId);
  const names = new Map(members.map((m) => [String(m.userId), m.user.name]));
  const cur = weekStartKey();
  const today = dateKey();

  const [now, prev, calendars, solvedDoubts] = await Promise.all([
    weeklyRanks(req.teamId, ids, names, cur),
    weeklyRanks(req.teamId, ids, names, addDays(cur, -7)),
    PlatformData.find({ userId: { $in: ids }, platform: { $in: ["leetcode", "codeforces"] } }).select("userId calendar").lean(),
    Doubt.find({ teamId: req.teamId, status: "solved", acceptedReplyAuthorId: { $ne: null } }).select("acceptedReplyAuthorId solvedAt updatedAt").lean(),
  ]);

  const mostImproved = members
    .map((m) => ({ id: String(m.userId), name: m.user.name, change: prev.rank[String(m.userId)] - now.rank[String(m.userId)], rank: now.rank[String(m.userId)] }))
    .sort((a, b) => b.change - a.change);

  const weekDaysSoFar = [];
  for (let d = cur; d <= today && weekDaysSoFar.length < 7; d = addDays(d, 1)) weekDaysSoFar.push(d);
  const week = { from: cur, to: addDays(cur, 6) };

  const activeDays = (uid) => {
    const cals = calendars.filter((c) => String(c.userId) === uid).map((c) => c.calendar || {});
    return weekDaysSoFar.filter((d) => cals.some((c) => (c[d] || 0) > 0)).length;
  };

  const consistent = best(members.map((m) => ({ m, v: activeDays(String(m.userId)) })));
  const hard = best(members.map((m) => ({ m, v: now.scored.find((s) => s.id === String(m.userId)).stats.hard })));
  const doubts = best(
    members.map((m) => ({ m, v: solvedDoubts.filter((d) => String(d.acceptedReplyAuthorId) === String(m.userId) && inWindow(d.solvedAt || d.updatedAt, week)).length }))
  );

  const award = (title, x, detail) => ({ title, id: String(x.m.userId), name: x.m.user.name, detail });
  res.json({
    mostImproved,
    awards: [
      award("Most consistent", consistent, `${consistent.v} active days this week`),
      award("Hard hitter", hard, `${hard.v} hard problems this week`),
      award("Doubt hero", doubts, `${doubts.v} doubts solved this week`),
    ],
  });
});

// GET /api/leaderboard/comparison
export const comparison = asyncHandler(async (req, res) => {
  const members = await getTeamMembers(req.teamId);
  const ids = members.map((m) => m.userId);
  const cur = weekStartKey();
  const week = { from: cur, to: addDays(cur, 6) };

  const [data, doubts, streaks, latest, stats] = await Promise.all([
    loadQuestionData(ids),
    Doubt.find({ teamId: req.teamId, status: "solved", acceptedReplyAuthorId: { $ne: null } }).select("acceptedReplyAuthorId solvedAt updatedAt").lean(),
    potdStreaks(req.teamId, ids),
    recentContests(ids, 1),
    weekStats(req.teamId, cur, ids),
  ]);
  const board = latest[0] ? await buildBoard(latest[0], members, req.teamId) : { rows: [] };
  const filters = { range: "this-week", source: "all", topic: "All", difficulty: "All" };

  res.json({
    metrics: [
      { key: "questions", label: "Questions" },
      { key: "hard", label: "Hard solved" },
      { key: "doubts", label: "Doubts solved" },
      { key: "contest", label: "Contest score" },
      { key: "streak", label: "Streak" },
      { key: "topics", label: "Topics" },
    ],
    members: members.map((m) => {
      const id = String(m.userId);
      const s = stats.byUser.get(id);
      const tracked = tallyUser(data, id, filters);
      return {
        id,
        name: m.user.name,
        values: {
          questions: s.easy + s.medium + s.hard,
          hard: s.hard,
          doubts: doubts.filter((d) => String(d.acceptedReplyAuthorId) === id && inWindow(d.solvedAt || d.updatedAt, week)).length,
          contest: board.rows.find((r) => r.id === id)?.score || 0,
          streak: streaks.get(id) || 0,
          topics: TOPIC_LIST.filter((t) => tracked.byTopic[t] && sum(tracked.byTopic[t]) > 0).length,
        },
      };
    }),
  });
});
