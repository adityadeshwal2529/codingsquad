import { z } from "zod";
import { Contest } from "../models/Contest.js";
import { Doubt, DoubtReply } from "../models/Doubt.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getOrCreatePotd } from "../services/potd.js";
import { getTeamMembers, memberIds } from "../services/membership.js";
import { notify } from "../services/notify.js";
import { logActivity } from "../services/activity.js";
import { evaluateBadges } from "../services/badges.js";
import { emitToTeam } from "../utils/realtime.js";

const tagList = z.array(z.string().trim().min(1).max(30)).min(1, "Add at least one tag").max(5);
const problemSchema = z
  .object({ name: z.string().trim().max(200), url: z.string().trim().max(300) })
  .nullable()
  .optional();

export const createSchema = z.object({
  source: z.enum(["potd", "contest", "other", "general"]),
  title: z.string().trim().min(5, "Title is too short").max(200),
  tags: tagList,
  difficulty: z.enum(["Easy", "Medium", "Hard"]).default("Medium"),
  askedTo: z.string().default("all"),
  problem: problemSchema,
});
export const updateSchema = z.object({
  title: z.string().trim().min(5).max(200),
  tags: tagList,
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  askedTo: z.string().default("all"),
});
export const replySchema = z.object({ body: z.string().trim().min(1, "Reply cannot be empty.").max(5000) });
export const acceptSchema = z.object({ replyId: z.string().min(1) });

// ---------- shape for the frontend ----------
function shape(d, replies) {
  return {
    id: String(d._id),
    authorId: String(d.authorId),
    title: d.title,
    source: d.source,
    problem: d.problem ? { name: d.problem.name, url: d.problem.url } : null,
    tags: d.tags,
    difficulty: d.difficulty,
    askedTo: d.askedTo,
    status: d.status,
    acceptedReplyId: d.acceptedReplyId ? String(d.acceptedReplyId) : null,
    createdAt: d.createdAt.toISOString(),
    replies: replies.map((r) => ({ id: String(r._id), authorId: String(r.authorId), createdAt: r.createdAt.toISOString(), body: r.body })),
  };
}

async function load(id, teamId) {
  const d = await Doubt.findOne({ _id: id, teamId });
  if (!d) throw new AppError("Doubt not found.", 404);
  return d;
}
const withReplies = async (d) => shape(d, await DoubtReply.find({ doubtId: d._id }).sort({ createdAt: 1 }).lean());

async function checkAskedTo(askedTo, teamId) {
  if (askedTo === "all") return;
  if (!(await memberIds(teamId)).some((id) => String(id) === askedTo)) throw new AppError("You can only ask a member of your team.", 400);
}

// GET /api/doubts/members
export const members = asyncHandler(async (req, res) => {
  const list = await getTeamMembers(req.teamId);
  res.json(list.map((m) => ({ id: String(m.userId), name: m.user.name, photoUrl: m.user.photoUrl || "" })));
});

// GET /api/doubts/context  (today's POTD and the latest contests, for the "ask about" picker)
export const context = asyncHandler(async (_req, res) => {
  const potd = await getOrCreatePotd();
  const latest = async (re) => Contest.findOne({ platform: "leetcode", name: re, startTime: { $lte: new Date() } }).sort({ startTime: -1 }).lean();
  const [weekly, biweekly] = await Promise.all([latest(/^Weekly Contest/i), latest(/^Biweekly Contest/i)]);

  res.json({
    potd: potd ? { name: potd.title, url: potd.link, difficulty: potd.difficulty, tags: potd.topicTags.slice(0, 3) } : null,
    contests: [weekly && { id: String(weekly._id), name: `${weekly.name} (latest)`, url: weekly.url }, biweekly && { id: String(biweekly._id), name: `${biweekly.name} (latest)`, url: biweekly.url }].filter(Boolean),
  });
});

// GET /api/doubts  (all doubts of the team with their replies; the page filters and sorts)
export const list = asyncHandler(async (req, res) => {
  const doubts = await Doubt.find({ teamId: req.teamId }).sort({ createdAt: -1 }).limit(500).lean();
  const replies = await DoubtReply.find({ doubtId: { $in: doubts.map((d) => d._id) } }).sort({ createdAt: 1 }).lean();
  const byDoubt = new Map();
  for (const r of replies) {
    const k = String(r.doubtId);
    if (!byDoubt.has(k)) byDoubt.set(k, []);
    byDoubt.get(k).push(r);
  }
  res.json(doubts.map((d) => shape(d, byDoubt.get(String(d._id)) || [])));
});

// POST /api/doubts
export const create = asyncHandler(async (req, res) => {
  await checkAskedTo(req.body.askedTo, req.teamId);
  const doubt = await Doubt.create({ ...req.body, problem: req.body.problem || null, teamId: req.teamId, authorId: req.user._id });

  emitToTeam(req.teamId, "doubt:new", { doubtId: String(doubt._id), title: doubt.title, authorName: req.user.name });
  await logActivity(req.teamId, req.user._id, "doubt", `asked a doubt: ${doubt.title}`);

  // Asked to one person: only that person is notified. Otherwise everyone.
  const others = (await memberIds(req.teamId)).filter((id) => String(id) !== String(req.user._id));
  await notify(doubt.askedTo === "all" ? others : [doubt.askedTo], {
    type: "new_doubt",
    title: `New doubt from ${req.user.name}`,
    body: `${doubt.title}\nTags: ${doubt.tags.join(", ")}`,
    link: "/doubts",
    emailKey: "newDoubt",
  });

  res.status(201).json(await withReplies(doubt));
});

// PATCH /api/doubts/:id  (author only)
export const update = asyncHandler(async (req, res) => {
  const d = await load(req.params.id, req.teamId);
  if (String(d.authorId) !== String(req.user._id)) throw new AppError("Only the author can edit this doubt.", 403);
  await checkAskedTo(req.body.askedTo, req.teamId);
  Object.assign(d, req.body);
  await d.save();
  res.json(await withReplies(d));
});

// DELETE /api/doubts/:id  (author only)
export const remove = asyncHandler(async (req, res) => {
  const d = await load(req.params.id, req.teamId);
  if (String(d.authorId) !== String(req.user._id)) throw new AppError("Only the author can delete this doubt.", 403);
  await DoubtReply.deleteMany({ doubtId: d._id });
  await d.deleteOne();
  res.json({ id: String(d._id) });
});

// POST /api/doubts/:id/replies  { body }
export const addReply = asyncHandler(async (req, res) => {
  const d = await load(req.params.id, req.teamId);
  const reply = await DoubtReply.create({ doubtId: d._id, authorId: req.user._id, body: req.body.body });

  emitToTeam(req.teamId, "doubt:reply", { doubtId: String(d._id), replyId: String(reply._id), authorName: req.user.name });
  if (String(d.authorId) !== String(req.user._id)) {
    await notify([d.authorId], { type: "doubt_reply", title: `${req.user.name} answered your doubt`, body: d.title, link: "/doubts", emailKey: "doubtReply" });
  }
  res.status(201).json(await withReplies(d));
});

// POST /api/doubts/:id/accept  { replyId }  (the asker only; accepting again undoes it)
export const acceptReply = asyncHandler(async (req, res) => {
  const d = await load(req.params.id, req.teamId);
  if (String(d.authorId) !== String(req.user._id)) throw new AppError("Only the person who asked can accept an answer.", 403);

  const reply = await DoubtReply.findOne({ _id: req.body.replyId, doubtId: d._id });
  if (!reply) throw new AppError("Answer not found on this doubt.", 404);

  if (String(d.acceptedReplyId) === String(reply._id)) {
    d.acceptedReplyId = null;
    d.acceptedReplyAuthorId = null;
    d.solvedAt = undefined;
    d.status = "open";
  } else {
    d.acceptedReplyId = reply._id;
    d.acceptedReplyAuthorId = reply.authorId;
    d.solvedAt = new Date();
    d.status = "solved";
    if (String(reply.authorId) !== String(req.user._id)) {
      await notify([reply.authorId], { type: "answer_accepted", title: "Your answer was accepted", body: d.title, link: "/doubts" });
    }
    await logActivity(req.teamId, req.user._id, "doubt_solved", `marked a doubt as solved: ${d.title}`);
  }
  await d.save();
  evaluateBadges(reply.authorId).catch(() => {});
  res.json(await withReplies(d));
});
