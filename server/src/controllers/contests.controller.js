import { z } from "zod";
import { DEFAULT_CONTEST_DIFFS, POSTMORTEM_WINDOW_HOURS } from "../config/constants.js";
import { Contest, ContestResult, ContestRsvp } from "../models/Contest.js";
import { ContestDraft, PostMortem } from "../models/Practice.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getTeamMembers } from "../services/membership.js";
import { upsertRevision } from "../services/revision.js";
import { ensureContests } from "../services/contestSync.js";
import { initials } from "../services/people.js";
import { logActivity } from "../services/activity.js";
import { evaluateBadges } from "../services/badges.js";

const HOUR = 3600000;
const DAY = 24 * HOUR;
const WEEKLY_OR_BIWEEKLY = /^(Bi)?weekly Contest \d+/i;

export const endOf = (c) => c.startTime.getTime() + (c.durationMins || 90) * 60000;

export const rsvpSchema = z.object({ going: z.boolean() });
export const draftSchema = z.object({}).passthrough();
export const postMortemSchema = z.object({
  questions: z
    .array(
      z.object({
        solved: z.boolean(),
        minutes: z.number().int().min(0).max(300).nullable().optional(),
        stuck: z.string().max(200).default(""),
        note: z.string().max(1000).default(""),
        revise: z.boolean().default(false),
      })
    )
    .max(6)
    .default([]),
  went: z.string().max(2000).default(""),
  practise: z.array(z.string().max(40)).max(12).default([]),
  practiseNote: z.string().max(2000).default(""),
});

// Question titles are known only after the contest starts
function questionsOf(c) {
  if (c.questions?.length >= 4) return c.questions.slice(0, 4).map((q) => ({ title: q.title, diff: q.diff }));
  return DEFAULT_CONTEST_DIFFS.map((diff, i) => ({ title: `Question ${i + 1}`, diff }));
}

// The best-known state for one member in one finished contest
function resultOf(r, c) {
  if (!r) return { took: false };
  return {
    took: true,
    solved: r.problemsSolved ?? 0,
    finish: r.finishMins ?? null,
    rank: r.rank ?? null,
    total: c.totalParticipants ?? null,
    rating: r.rating ?? null,
    change: r.ratingChange ?? null,
  };
}

// GET /api/contests/data   (calendar + results + post-mortems + my RSVPs and drafts)
export const getData = asyncHandler(async (req, res) => {
  await ensureContests().catch(() => {});
  const now = Date.now();
  const me = String(req.user._id);

  const contests = await Contest.find({
    platform: "leetcode",
    name: WEEKLY_OR_BIWEEKLY,
    startTime: { $gte: new Date(now - 100 * DAY), $lte: new Date(now + 60 * DAY) },
  })
    .sort({ startTime: 1 })
    .lean();
  const ids = contests.map((c) => c._id);
  const ended = contests.filter((c) => endOf(c) <= now);

  const members = await getTeamMembers(req.teamId);
  const memberIds = members.map((m) => m.userId);

  const [rsvps, results, postMortems, drafts] = await Promise.all([
    ContestRsvp.find({ contestId: { $in: ids }, userId: { $in: memberIds } }).lean(),
    ContestResult.find({ contestId: { $in: ended.map((c) => c._id) }, userId: { $in: memberIds } }).lean(),
    PostMortem.find({ contestId: { $in: ended.map((c) => c._id) }, teamId: req.teamId }).lean(),
    ContestDraft.find({ contestId: { $in: ids }, userId: req.user._id }).lean(),
  ]);

  const out = {
    meId: me,
    members: members.map((m) => ({ id: String(m.userId), name: m.user.name, initials: initials(m.user.name), photoUrl: m.user.photoUrl || "" })),
    contests: contests.map((c) => ({
      id: String(c._id),
      type: /^bi/i.test(c.name) ? "biweekly" : "weekly",
      name: c.name,
      start: c.startTime.getTime(),
      end: endOf(c),
      questions: questionsOf(c),
      // everyone else who is coming (my own answer is in `rsvps`)
      going: rsvps.filter((r) => String(r.contestId) === String(c._id) && r.status === "coming" && String(r.userId) !== me).map((r) => String(r.userId)),
    })),
    results: {},
    postMortems: {},
    rsvps: {},
    drafts: {},
  };

  for (const r of rsvps) if (String(r.userId) === me) out.rsvps[String(r.contestId)] = r.status === "coming";

  for (const c of ended) {
    const cid = String(c._id);
    out.results[cid] = {};
    for (const m of members) {
      const r = results.find((x) => String(x.contestId) === cid && String(x.userId) === String(m.userId));
      out.results[cid][String(m.userId)] = resultOf(r, c);
    }
  }

  for (const p of postMortems) {
    const cid = String(p.contestId);
    out.postMortems[cid] ??= {};
    out.postMortems[cid][String(p.userId)] = {
      questions: p.questions,
      went: p.went,
      practise: p.practise,
      practiseNote: p.practiseNote,
      postedAt: p.postedAt.getTime(),
      late: p.late,
    };
  }

  for (const d of drafts) out.drafts[String(d.contestId)] = d.data;

  res.json(out);
});

// POST /api/contests/:id/rsvp  { going }
export const rsvp = asyncHandler(async (req, res) => {
  const c = await Contest.findById(req.params.id);
  if (!c) throw new AppError("Contest not found", 404);
  if (endOf(c) <= Date.now()) throw new AppError("This contest is over", 400);

  await ContestRsvp.updateOne(
    { contestId: c._id, userId: req.user._id },
    { $set: { status: req.body.going ? "coming" : "not_coming", reminded: false } },
    { upsert: true }
  );
  if (req.body.going) await logActivity(req.teamId, req.user._id, "contest", `is coming to ${c.name}`);
  res.json({ ok: true });
});

// PUT /api/contests/:id/draft  (private to the author)
export const saveDraft = asyncHandler(async (req, res) => {
  const c = await Contest.findById(req.params.id).select("_id");
  if (!c) throw new AppError("Contest not found", 404);
  await ContestDraft.updateOne({ contestId: c._id, userId: req.user._id }, { $set: { data: req.body } }, { upsert: true });
  res.json({ ok: true });
});

// POST /api/contests/:id/post-mortem
export const postPostMortem = asyncHandler(async (req, res) => {
  const c = await Contest.findById(req.params.id);
  if (!c) throw new AppError("Contest not found", 404);
  if (c.startTime.getTime() > Date.now()) throw new AppError("You can write the post-mortem after the contest starts", 400);

  const postedAt = new Date();
  const late = postedAt.getTime() > endOf(c) + POSTMORTEM_WINDOW_HOURS * HOUR;
  const { questions, went, practise, practiseNote } = req.body;

  await PostMortem.findOneAndUpdate(
    { contestId: c._id, userId: req.user._id },
    { $set: { teamId: req.teamId, questions, went, practise, practiseNote, postedAt, late } },
    { upsert: true }
  );
  await ContestDraft.deleteOne({ contestId: c._id, userId: req.user._id });

  // Questions marked "revise" go to the revision list
  const names = questionsOf(c);
  for (const [i, q] of questions.entries()) {
    if (!q.revise) continue;
    await upsertRevision(req.user._id, {
      title: `${c.name} Q${i + 1}: ${names[i]?.title || `Question ${i + 1}`}`,
      url: c.url,
      difficulty: names[i]?.diff || "",
      topics: practise.slice(0, 2),
      reason: `Got stuck in ${c.name} post-mortem`,
      source: "contest",
      sourceKey: `pm:${c._id}:${i}`,
    });
  }

  await logActivity(req.teamId, req.user._id, "post_mortem", `wrote a post-mortem for ${c.name}`);
  evaluateBadges(req.user._id).catch(() => {});

  res.json({ questions, went, practise, practiseNote, postedAt: postedAt.getTime(), late });
});
