import { z } from "zod";
import { Contest } from "../models/Contest.js";
import { PostMortem, RevisionItem, Goal } from "../models/Practice.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getTeamMembers, requireMembership } from "../services/membership.js";
import { upsertRevision } from "../services/revision.js";
import { logActivity } from "../services/activity.js";
import { weekStats } from "../services/leaderboard.js";
import { goalProgress } from "../services/goals.js";
import { fromDateKey, isDateKey, weekStartKey } from "../utils/ist.js";

// ---------- Post-mortems ----------
export const postMortemSchema = z.object({
  wentWell: z.string().trim().max(3000).default(""),
  stuckProblem: z.string().trim().max(200).default(""),
  stuckLink: z.string().trim().max(300).refine((v) => v === "" || /^https?:\/\//.test(v), "Link must be a valid link").default(""),
  stuckWhy: z.string().trim().max(3000).default(""),
  toPractise: z.string().trim().max(3000).default(""),
  questions: z
    .array(z.object({ label: z.string().trim().min(1).max(40), solved: z.boolean(), timeMins: z.number().int().min(0).max(300).nullable().optional(), note: z.string().trim().max(500).optional() }))
    .max(6)
    .default([]),
});

// GET /api/contests/:id/post-mortems  (visible to the whole team)
export const listPostMortems = asyncHandler(async (req, res) => {
  const membership = await requireMembership(req.user._id);
  const [items, members] = await Promise.all([
    PostMortem.find({ contestId: req.params.id, teamId: membership.teamId }).sort({ createdAt: 1 }).lean(),
    getTeamMembers(membership.teamId),
  ]);
  const userOf = new Map(members.map((m) => [String(m.userId), m.user]));
  res.json({
    success: true,
    postMortems: items.map((p) => ({
      ...p,
      id: p._id,
      author: { id: p.userId, name: userOf.get(String(p.userId))?.name || "Former member", photoUrl: userOf.get(String(p.userId))?.photoUrl || "" },
    })),
    missing: members.filter((m) => !items.some((p) => String(p.userId) === String(m.userId))).map((m) => ({ id: m.userId, name: m.user.name })),
  });
});

// POST /api/contests/:id/post-mortems  (create or update yours)
export const savePostMortem = asyncHandler(async (req, res) => {
  const membership = await requireMembership(req.user._id);
  const contest = await Contest.findById(req.params.id);
  if (!contest) throw new AppError("Contest not found", 404);
  if (contest.startTime > new Date()) throw new AppError("You can write the post-mortem after the contest starts", 400);

  const pm = await PostMortem.findOneAndUpdate(
    { contestId: contest._id, userId: req.user._id },
    { $set: { ...req.body, teamId: membership.teamId } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // A problem you got stuck on goes to your revision list
  if (req.body.stuckProblem) {
    await upsertRevision(req.user._id, {
      problem: req.body.stuckProblem,
      link: req.body.stuckLink,
      reason: req.body.stuckWhy || `Got stuck in ${contest.name}`,
      source: "postmortem",
      sourceKey: `pm:${contest._id}`,
    });
  }
  await logActivity(membership.teamId, req.user._id, "post_mortem", `wrote a post-mortem for ${contest.name}`);
  res.json({ success: true, postMortem: pm });
});

// ---------- Revision list ----------
export const revisionSchema = z.object({
  problem: z.string().trim().min(2).max(200),
  link: z.string().trim().max(300).refine((v) => v === "" || /^https?:\/\//.test(v), "Link must be a valid link").default(""),
  reason: z.string().trim().max(1000).default(""),
});
export const revisedSchema = z.object({ revised: z.boolean() });

// GET /api/revision?revised=true|false
export const listRevision = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };
  if (req.query.revised === "true") filter.revised = true;
  if (req.query.revised === "false") filter.revised = false;
  const items = await RevisionItem.find(filter).sort({ revised: 1, createdAt: -1 }).limit(200).lean();
  res.json({ success: true, items: items.map((i) => ({ ...i, id: i._id })) });
});

// POST /api/revision
export const addRevision = asyncHandler(async (req, res) => {
  const item = await RevisionItem.create({ ...req.body, userId: req.user._id, source: "manual" });
  res.status(201).json({ success: true, item });
});

// PATCH /api/revision/:id  { revised }
export const markRevised = asyncHandler(async (req, res) => {
  const item = await RevisionItem.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: { revised: req.body.revised, revisedAt: req.body.revised ? new Date() : null } },
    { new: true }
  );
  if (!item) throw new AppError("Item not found", 404);
  res.json({ success: true, item });
});

// ---------- Individual weekly goals (no team goals) ----------
export const goalSchema = z.object({
  targets: z.object({
    problems: z.number().int().min(0).max(200).default(0),
    potdDays: z.number().int().min(0).max(7).default(0),
    contests: z.number().int().min(0).max(5).default(0),
  }),
});

// GET /api/goals?week=YYYY-MM-DD
export const getGoal = asyncHandler(async (req, res) => {
  const membership = await requireMembership(req.user._id);
  const current = weekStartKey();
  const week = req.query.week && isDateKey(String(req.query.week)) ? weekStartKey(fromDateKey(String(req.query.week))) : current;
  if (week > current) throw new AppError("That week has not started yet", 400);

  const goal = await Goal.findOne({ userId: req.user._id, weekStart: week }).lean();
  const { byUser } = await weekStats(membership.teamId, week, [req.user._id]);
  const progress = goalProgress(goal?.targets, byUser.get(String(req.user._id)));

  res.json({ success: true, weekStart: week, goal: goal ? { targets: goal.targets, achieved: goal.achieved } : null, progress });
});

// POST /api/goals  - sets this week's goal
export const saveGoal = asyncHandler(async (req, res) => {
  const membership = await requireMembership(req.user._id);
  const week = weekStartKey();
  const goal = await Goal.findOneAndUpdate(
    { userId: req.user._id, weekStart: week },
    { $set: { targets: req.body.targets, teamId: membership.teamId } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  res.json({ success: true, weekStart: week, goal });
});
