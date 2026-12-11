import { z } from "zod";
import { Meeting } from "../models/Meeting.js";
import { Note, RevisionItem } from "../models/Practice.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getTeamMembers } from "../services/membership.js";

// ---------- Revision list ----------
const shapeItem = (i) => ({
  id: String(i._id),
  title: i.title,
  url: i.url,
  difficulty: i.difficulty,
  topics: i.topics,
  source: i.source,
  reason: i.reason,
  addedAt: i.addedAt.toISOString(),
  revised: i.revised,
  revisedAt: i.revisedAt ? i.revisedAt.toISOString() : null,
});

export const revisionSchema = z.object({
  title: z.string().trim().min(2, "Enter a problem name").max(200),
  url: z.string().trim().max(300).refine((v) => v === "" || /^https?:\/\//.test(v), "Link must be a valid link").default(""),
  difficulty: z.enum(["Easy", "Medium", "Hard"]).default("Medium"),
  topic: z.string().trim().max(60).default(""),
});
export const revisedSchema = z.object({ stillStuck: z.boolean().default(false) });

// GET /api/revision
export const listRevision = asyncHandler(async (req, res) => {
  const items = await RevisionItem.find({ userId: req.user._id }).sort({ addedAt: -1 }).limit(500);
  res.json(items.map(shapeItem));
});

// POST /api/revision
export const addRevision = asyncHandler(async (req, res) => {
  const { title, url, difficulty, topic } = req.body;
  const item = await RevisionItem.create({
    userId: req.user._id,
    title,
    url,
    difficulty,
    topics: topic ? [topic] : [],
    source: "manual",
    reason: "Added by me",
  });
  res.status(201).json(shapeItem(item));
});

// PATCH /api/revision/:id  { stillStuck }
export const markRevised = asyncHandler(async (req, res) => {
  const item = await RevisionItem.findOne({ _id: req.params.id, userId: req.user._id });
  if (!item) throw new AppError("Item not found", 404);

  if (req.body.stillStuck) {
    item.addedAt = new Date(); // goes back to the top of the list
    item.reason = "Still stuck after revising";
  } else {
    item.revised = true;
    item.revisedAt = new Date();
  }
  await item.save();
  res.json(shapeItem(item));
});

// ---------- Personal notes ----------
const shapeNote = (n) => ({
  id: String(n._id),
  title: n.title,
  topic: n.topic,
  body: n.body,
  pinned: n.pinned,
  fromPotd: n.fromPotd,
  updatedAt: n.updatedAt.toISOString(),
});

export const noteSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Give the note a title").max(150),
  topic: z.string().trim().max(60).default(""),
  body: z.string().max(10000).default(""),
});

// GET /api/notes
export const listNotes = asyncHandler(async (req, res) => {
  const notes = await Note.find({ userId: req.user._id }).sort({ updatedAt: -1 }).limit(500);
  res.json(notes.map(shapeNote));
});

// POST /api/notes  (with an id it edits that note)
export const saveNote = asyncHandler(async (req, res) => {
  const { id, title, topic, body } = req.body;
  if (id) {
    const note = await Note.findOneAndUpdate({ _id: id, userId: req.user._id }, { $set: { title, topic, body } }, { new: true });
    if (!note) throw new AppError("Note not found", 404);
    return res.json(shapeNote(note));
  }
  const note = await Note.create({ userId: req.user._id, title, topic, body });
  res.status(201).json(shapeNote(note));
});

// DELETE /api/notes/:id
export const removeNote = asyncHandler(async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!note) throw new AppError("Note not found", 404);
  res.json({ id: String(note._id) });
});

// POST /api/notes/:id/pin
export const togglePin = asyncHandler(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, userId: req.user._id });
  if (!note) throw new AppError("Note not found", 404);
  note.pinned = !note.pinned;
  await note.save({ timestamps: false }); // pinning is not an edit
  res.json(shapeNote(note));
});

// ---------- Team meeting notes (from meetings of my team) ----------
// GET /api/my-space/meeting-notes
export const meetingNotes = asyncHandler(async (req, res) => {
  const [meetings, members] = await Promise.all([
    Meeting.find({ teamId: req.teamId, notes: { $ne: null }, invited: req.user._id }).sort({ startTime: -1 }).limit(50).lean(),
    getTeamMembers(req.teamId),
  ]);
  const nameOf = new Map(members.map((m) => [String(m.userId), m.user.name]));

  res.json(
    meetings.map((m) => ({
      id: String(m._id),
      title: m.title,
      date: m.startTime.toISOString(),
      learned: m.notes.learned,
      actionItems: m.notes.actionItems.map((a) => ({
        id: a.id,
        text: a.text,
        assignee: a.assignee === String(req.user._id) ? "You" : nameOf.get(a.assignee) || "Unassigned",
        done: a.done,
      })),
    }))
  );
});

// POST /api/my-space/meeting-notes/:meetingId/items/:itemId/toggle
export const toggleActionItem = asyncHandler(async (req, res) => {
  const meeting = await Meeting.findOne({ _id: req.params.meetingId, teamId: req.teamId });
  if (!meeting?.notes) throw new AppError("Meeting notes not found", 404);
  const item = meeting.notes.actionItems.find((a) => a.id === req.params.itemId);
  if (!item) throw new AppError("Action item not found", 404);
  item.done = !item.done;
  await meeting.save();
  res.json({ ok: true });
});
