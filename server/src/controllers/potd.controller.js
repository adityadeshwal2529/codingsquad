import { z } from "zod";
import { DONE_STATUSES, POTD_STATUS, REVISION_STATUSES } from "../config/constants.js";
import { Doubt } from "../models/Doubt.js";
import { Note, RevisionItem } from "../models/Practice.js";
import { PotdEntry, PotdProblem } from "../models/Potd.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { addDays, isDateKey, potdDateKey } from "../utils/ist.js";
import { ensurePotdHistory, getOrCreatePotd } from "../services/potd.js";
import { getTeamMembers, memberIds } from "../services/membership.js";
import { upsertRevision } from "../services/revision.js";
import { evaluateBadges } from "../services/badges.js";
import { logActivity } from "../services/activity.js";
import { notify } from "../services/notify.js";
import { computeStreak } from "../services/streak.math.js";
import { Team } from "../models/Team.js";
import { teamStreak } from "../services/teamStreak.js";
import { emitToTeam } from "../utils/realtime.js";

export const entrySchema = z.object({
  status: z.enum(Object.values(POTD_STATUS), { message: "Please choose whether you solved it." }),
  approach: z.string().max(5000).default(""),
  code: z.string().max(10000).default(""),
  language: z.string().max(30).default("javascript"),
  timeTaken: z.string().max(30).default(""),
  privateNote: z.string().max(2000).default(""),
});

// The frontend identifies a POTD as "potd-YYYY-MM-DD"
const potdId = (p) => `potd-${p.date}`;
const shape = (p) => ({ id: potdId(p), date: p.date, title: p.title, difficulty: p.difficulty, tags: p.topicTags || [], url: p.link });

async function findPotd(id) {
  const date = String(id).replace(/^potd-/, "");
  if (!isDateKey(date)) throw new AppError("Problem not found", 404);
  const p = await PotdProblem.findOne({ date });
  if (!p) throw new AppError("Problem not found", 404);
  return p;
}

// GET /api/potd/today
export const todayPotd = asyncHandler(async (_req, res) => {
  const p = await getOrCreatePotd();
  if (!p) throw new AppError("Today's problem is not available yet, please try again in a moment.", 503);
  res.json(shape(p));
});

// GET /api/potd/:id/feed
// Spoiler rule (enforced here): other members' approach and code are only sent
// after the viewer has submitted their own entry.
export const feed = asyncHandler(async (req, res) => {
  const p = await findPotd(req.params.id);
  const [members, entries] = await Promise.all([getTeamMembers(req.teamId), PotdEntry.find({ potdId: p._id, teamId: req.teamId }).lean()]);

  const mine = entries.find((e) => String(e.userId) === String(req.user._id));
  const unlocked = Boolean(mine);

  const rows = members.map((m) => {
    const e = entries.find((x) => String(x.userId) === String(m.userId));
    const isMe = String(m.userId) === String(req.user._id);
    const canSee = isMe || unlocked;
    return {
      member: { id: String(m.userId), name: m.user.name, photoUrl: m.user.photoUrl || "", onLeave: false },
      status: e ? e.status : null,
      submittedAt: e ? e.createdAt.toISOString() : null,
      hasApproach: e ? Boolean(e.approach || e.code) : false,
      approach: e && canSee ? e.approach : "",
      code: e && canSee ? e.code : "",
      language: e ? e.language : "javascript",
      timeTaken: e && canSee ? e.timeTaken : "",
    };
  });

  res.json({
    rows,
    unlocked,
    solvedCount: entries.filter((e) => DONE_STATUSES.includes(e.status)).length,
    eligibleCount: members.length,
  });
});

// POST /api/potd/:id/entry  (one submission per day, cannot be changed)
export const submit = asyncHandler(async (req, res) => {
  const p = await findPotd(req.params.id);
  if (p.date !== potdDateKey()) throw new AppError("You can only submit today's problem.", 400);

  const { status, approach, code, language, timeTaken, privateNote } = req.body;

  let entry;
  try {
    entry = await PotdEntry.create({
      potdId: p._id,
      userId: req.user._id,
      teamId: req.teamId,
      date: p.date,
      status,
      approach: approach.trim(),
      code,
      language,
      timeTaken: timeTaken.trim(),
      privateNote: privateNote.trim(),
    });
  } catch (err) {
    if (err.code === 11000) throw new AppError("You have already submitted for today.", 409);
    throw err;
  }

  // Not solved, or needed the solution: it goes to the revision list by itself
  if (REVISION_STATUSES.includes(status)) {
    await upsertRevision(req.user._id, {
      title: p.title,
      url: p.link,
      difficulty: p.difficulty || "",
      topics: p.topicTags || [],
      reason: status === POTD_STATUS.NOT_SOLVED ? "Not solved in POTD" : "Needed the solution in POTD",
      source: "potd",
      sourceKey: `potd:${p.date}`,
    });
  }

  // The private note shows up in My Space > Notes
  if (entry.privateNote) {
    await Note.create({ userId: req.user._id, title: `${p.title} (POTD)`, topic: p.topicTags?.[0] || "", body: entry.privateNote, fromPotd: true });
  }

  await logActivity(req.teamId, req.user._id, "potd", DONE_STATUSES.includes(status) ? "solved today's POTD" : "tried today's POTD");
  // Only metadata goes over the socket, never the approach or code
  emitToTeam(req.teamId, "potd:new-entry", { potdId: potdId(p), userId: String(req.user._id), status });
  evaluateBadges(req.user._id).catch(() => {});

  res.status(201).json({ ok: true });
});

// POST /api/potd/:id/revision
export const addToRevision = asyncHandler(async (req, res) => {
  const p = await findPotd(req.params.id);
  const key = `potd:${p.date}`;
  if (await RevisionItem.exists({ userId: req.user._id, sourceKey: key })) return res.json({ ok: true, alreadyAdded: true });

  await upsertRevision(req.user._id, {
    title: p.title,
    url: p.link,
    difficulty: p.difficulty || "",
    topics: p.topicTags || [],
    reason: "Added manually from POTD",
    source: "potd",
    sourceKey: key,
  });
  res.json({ ok: true, alreadyAdded: false });
});

// GET /api/potd/streak  (last 7 days of dots + personal and team streak)
export const streak = asyncHandler(async (req, res) => {
  const today = potdDateKey();
  const from = addDays(today, -400);
  const [entries, team, members] = await Promise.all([
    PotdEntry.find({ userId: req.user._id, date: { $gte: from, $lte: today } }).select("date status").lean(),
    Team.findById(req.teamId),
    memberIds(req.teamId),
  ]);
  const statusOn = new Map(entries.map((e) => [e.date, e.status]));

  const dots = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(today, -i);
    const status = statusOn.get(date) ?? null;
    dots.push({ date, state: status === null ? (i === 0 ? "pending" : "missed") : DONE_STATUSES.includes(status) ? "done" : "attempted" });
  }

  const done = new Set(entries.filter((e) => DONE_STATUSES.includes(e.status)).map((e) => e.date));
  res.json({
    dots,
    personalStreak: computeStreak(done, new Set(), today),
    teamStreak: (await teamStreak(team, members.length)).days,
  });
});

// GET /api/potd/previous  (the 7 days before today)
export const previous = asyncHandler(async (req, res) => {
  await ensurePotdHistory(8);
  const today = potdDateKey();
  const dates = Array.from({ length: 7 }, (_, i) => addDays(today, -(i + 1)));

  const [problems, mine] = await Promise.all([
    PotdProblem.find({ date: { $in: dates } }).lean(),
    PotdEntry.find({ userId: req.user._id, date: { $in: dates } }).select("date status").lean(),
  ]);
  const statusOn = new Map(mine.map((e) => [e.date, e.status]));
  const byDate = new Map(problems.map((p) => [p.date, p]));

  res.json(dates.filter((d) => byDate.has(d)).map((d) => ({ ...shape(byDate.get(d)), myStatus: statusOn.get(d) ?? null })));
});

// POST /api/potd/:id/hint  -> opens a doubt for the team
export const hint = asyncHandler(async (req, res) => {
  const p = await findPotd(req.params.id);
  const title = `Need a hint: ${p.title}`;

  await Doubt.create({
    teamId: req.teamId,
    authorId: req.user._id,
    title,
    source: "potd",
    problem: { name: p.title, url: p.link },
    tags: (p.topicTags || []).slice(0, 3),
    difficulty: p.difficulty || "Medium",
    askedTo: "all",
  });

  const others = (await memberIds(req.teamId)).filter((id) => String(id) !== String(req.user._id));
  await notify(others, { type: "new_doubt", title: `New doubt from ${req.user.name}`, body: title, link: "/doubts", emailKey: "newDoubt" });
  await logActivity(req.teamId, req.user._id, "doubt", `asked for a hint on ${p.title}`);
  res.status(201).json({ ok: true, doubtTitle: title });
});
