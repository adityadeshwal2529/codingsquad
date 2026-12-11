import { DASHBOARD_TOPICS } from "../config/constants.js";
import { Team } from "../models/Team.js";
import { Meeting } from "../models/Meeting.js";
import { ContestResult } from "../models/Contest.js";
import { Doubt, DoubtReply } from "../models/Doubt.js";
import { Activity } from "../models/Engagement.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { addDays, dateKey, weekStartKey } from "../utils/ist.js";
import { dashboardMembers, firstName, loadPeople } from "../services/people.js";
import { getOrCreatePotd } from "../services/potd.js";
import { teamStreak } from "../services/teamStreak.js";
import { computeWeekLeaderboard } from "../services/leaderboard.js";

const minutesAgo = (date) => Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
const weekdayOf = (key) => new Date(`${key}T00:00:00Z`).getUTCDay(); // 0 = Sunday
const shortDate = (key) => new Date(`${key}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

// GET /api/dashboard
export const getDashboard = asyncHandler(async (req, res) => {
  const teamId = req.teamId;
  const [team, { members }] = await Promise.all([Team.findById(teamId), dashboardMembers(teamId, req.user._id)]);
  const [potd, streak, contestsDone, meetings] = await Promise.all([
    getOrCreatePotd(),
    teamStreak(team, members.length),
    ContestResult.countDocuments({ userId: req.user._id }),
    Meeting.find({ teamId, startTime: { $gte: new Date(Date.now() - 4 * 3600000) } }).sort({ startTime: 1 }).limit(5).lean(),
  ]);

  const me = members.find((m) => m.id === String(req.user._id));
  const solvedToday = members.filter((m) => m.potdDone).length;
  const next = meetings.find((m) => new Date(m.startTime).getTime() + m.durationMin * 60000 > Date.now());

  res.json({
    members,
    potd: {
      title: potd?.title || "Today's problem is not available yet",
      difficulty: potd?.difficulty || null,
      solvedCount: solvedToday,
      activeCount: members.length,
      youSolved: me ? me.potdDone : null,
    },
    contestsDone,
    meeting: next ? { id: String(next._id), title: next.title, startTime: next.startTime.toISOString(), meetLink: next.meetLink } : null,
    streak: { days: streak.days, rule: streak.rule, needed: streak.needed, solvedToday, activeCount: members.length },
  });
});

// ---------- Rating comparison ----------
const WEEKS = { "1m": 5, "3m": 13, all: 40 };

// GET /api/stats/rating?range=1m|3m|all  (a point for every Sunday, the day of the weekly contest)
export const ratingHistory = asyncHandler(async (req, res) => {
  const n = WEEKS[req.query.range] ?? WEEKS["3m"];
  const people = await loadPeople(req.teamId, req.user._id, { withCalendar: true });
  const shown = people.filter((p) => p.show("showRating") && !p.syncError);

  const today = dateKey();
  const lastSunday = addDays(today, -weekdayOf(today));
  const dates = Array.from({ length: n }, (_, i) => addDays(lastSunday, -7 * (n - 1 - i)));

  // Rating after the latest contest on or before each Sunday (from the member's contest history)
  const ratings = shown.map((p) => {
    const history = (p.leetcode?.contestHistory || []).map((h) => ({ day: dateKey(new Date(h.startTime)), rating: h.rating })).sort((a, b) => a.day.localeCompare(b.day));
    return dates.map((d) => {
      let value = null;
      for (const h of history) if (h.day <= d) value = h.rating;
      return value;
    });
  });

  const points = dates.map((date, i) => {
    const point = { date, label: shortDate(date) };
    shown.forEach((_, k) => {
      point[`s${k}`] = ratings[k][i];
    });
    return point;
  });

  res.json({
    points,
    series: shown.map((p, k) => ({ key: `s${k}`, name: p.user.name, isYou: p.isMe })),
    hiddenCount: people.length - shown.length,
  });
});

// GET /api/stats/topics
export const topicStrength = asyncHandler(async (req, res) => {
  const people = await loadPeople(req.teamId, req.user._id);
  const shown = people.filter((p) => p.show("showTopics") && !p.syncError);
  const topics = Object.keys(DASHBOARD_TOPICS);

  res.json({
    topics,
    members: shown.map((p) => {
      const counts = p.leetcode?.latest?.topicCounts || {};
      return {
        id: p.id,
        name: p.user.name,
        isYou: p.isMe,
        counts: Object.fromEntries(topics.map((t) => [t, DASHBOARD_TOPICS[t].reduce((sum, slug) => sum + (counts[slug] || 0), 0)])),
      };
    }),
    hiddenCount: people.length - shown.length,
  });
});

// GET /api/stats/heatmap  (last 53 weeks, LeetCode + Codeforces activity)
const HEATMAP_DAYS = 371;
export const heatmap = asyncHandler(async (req, res) => {
  const people = await loadPeople(req.teamId, req.user._id, { withCalendar: true });
  const shown = people.filter((p) => p.show("showHeatmap") && !p.syncError);
  const today = dateKey();
  const dates = Array.from({ length: HEATMAP_DAYS }, (_, i) => addDays(today, -(HEATMAP_DAYS - 1 - i)));

  res.json({
    dates,
    members: shown.map((p) => {
      const lc = p.platforms.leetcode?.calendar || {};
      const cf = p.platforms.codeforces?.calendar || {};
      return { id: p.id, name: p.user.name, isYou: p.isMe, counts: dates.map((d) => (lc[d] || 0) + (cf[d] || 0)) };
    }),
    hiddenCount: people.length - shown.length,
  });
});

// GET /api/stats/activity
const FEED_TYPE = {
  potd: "potd",
  doubt: "doubt",
  doubt_solved: "doubt",
  contest: "contest",
  post_mortem: "contest",
  badge: "badge",
  streak: "streak",
  meeting: "meeting",
  team_created: "join",
  member_joined: "join",
  member_left: "join",
  member_removed: "join",
};

export const activityFeed = asyncHandler(async (req, res) => {
  const items = await Activity.find({ teamId: req.teamId }).sort({ createdAt: -1 }).limit(12).populate("userId", "name").lean();
  res.json(
    items.map((a) => ({
      id: String(a._id),
      type: FEED_TYPE[a.type] || "join",
      actor: a.userId && String(a.userId._id) === String(req.user._id) ? "You" : firstName(a.userId?.name || "Someone"),
      action: a.text,
      minutesAgo: minutesAgo(a.createdAt),
    }))
  );
});

// GET /api/stats/leaderboard-preview  (this week's top 3)
export const leaderboardPreview = asyncHandler(async (req, res) => {
  const [people, lb] = await Promise.all([loadPeople(req.teamId, req.user._id), computeWeekLeaderboard(req.teamId, weekStartKey())]);
  if (lb.teamLeave) return res.json({ top: [], rankedCount: 0 });

  const byId = new Map(people.map((p) => [p.id, p]));
  const ranked = lb.rows
    .filter((r) => {
      const p = byId.get(String(r.userId));
      return p && !p.syncError && (p.show("showSolved") || p.show("showRating") || p.show("showStreak"));
    })
    .sort((a, b) => b.points - a.points)
    .map((r, i) => ({ id: String(r.userId), name: r.name, isYou: String(r.userId) === String(req.user._id), points: r.points, rank: i + 1 }));

  res.json({ top: ranked.slice(0, 3), rankedCount: ranked.length });
});

// GET /api/stats/open-doubts
export const openDoubts = asyncHandler(async (req, res) => {
  const items = await Doubt.find({ teamId: req.teamId, status: "open" }).sort({ createdAt: -1 }).limit(5).populate("authorId", "name").lean();
  const counts = await DoubtReply.aggregate([{ $match: { doubtId: { $in: items.map((d) => d._id) } } }, { $group: { _id: "$doubtId", n: { $sum: 1 } } }]);
  const answers = new Map(counts.map((c) => [String(c._id), c.n]));

  res.json(
    items.map((d) => ({
      id: String(d._id),
      title: d.title,
      tags: d.tags,
      answers: answers.get(String(d._id)) || 0,
      minutesAgo: minutesAgo(d.createdAt),
      author: String(d.authorId?._id) === String(req.user._id) ? "You" : firstName(d.authorId?.name || "Someone"),
    }))
  );
});

