import { z } from "zod";
import { env } from "../config/env.js";
import { Meeting } from "../models/Meeting.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { dateKey } from "../utils/ist.js";
import { getTeamMembers, memberIds } from "../services/membership.js";
import { createMeetEvent, getAuthUrl, handleCallback } from "../services/googleCalendar.js";
import { buildIcs } from "../services/ics.js";
import { notify } from "../services/notify.js";
import { logActivity } from "../services/activity.js";

export const scheduleSchema = z.object({
  title: z.string().trim().min(2, "Give the meeting a title").max(120),
  type: z.enum(["contest", "mock", "other"]).default("other"),
  startTime: z.coerce.date(),
  durationMin: z.coerce.number().int().min(10).max(300).default(60),
  meetLink: z.string().trim().max(300).refine((v) => v === "" || /^https?:\/\//.test(v), "The meeting link must start with https://").default(""),
  linkedContest: z.string().trim().max(120).default(""),
  agenda: z.string().trim().max(1000).default(""),
  invited: z.array(z.string()).default([]),
});

export const notesSchema = z.object({
  learned: z.string().max(5000).default(""),
  actionItems: z
    .array(z.object({ id: z.string().min(1), text: z.string().trim().min(1).max(300), assignee: z.string().default(""), done: z.boolean().default(false) }))
    .max(30)
    .default([]),
});

const hasEnded = (m) => m.startTime.getTime() + m.durationMin * 60000 <= Date.now();

const shape = (m) => ({
  id: String(m._id),
  title: m.title,
  type: m.type,
  startTime: m.startTime.toISOString(),
  durationMin: m.durationMin,
  meetLink: m.meetLink,
  linkedContest: m.linkedContest,
  agenda: m.agenda,
  invited: m.invited.map(String),
  attended: m.attended.map(String),
  createdBy: String(m.createdBy),
  notes: m.notes ? { learned: m.notes.learned, actionItems: m.notes.actionItems.map((a) => ({ id: a.id, text: a.text, assignee: a.assignee, done: a.done })) } : null,
});

async function loadMeeting(id, teamId) {
  const m = await Meeting.findOne({ _id: id, teamId });
  if (!m) throw new AppError("Meeting not found", 404);
  return m;
}

// GET /api/meetings/members
export const members = asyncHandler(async (req, res) => {
  const list = await getTeamMembers(req.teamId);
  res.json(list.map((m) => ({ id: String(m.userId), name: m.user.name, photoUrl: m.user.photoUrl || "" })));
});

// GET /api/meetings  -> { upcoming, past }  (a meeting is "past" once its end time has gone by)
export const list = asyncHandler(async (req, res) => {
  const all = await Meeting.find({ teamId: req.teamId }).sort({ startTime: 1 }).limit(300);
  res.json({
    upcoming: all.filter((m) => !hasEnded(m)).map(shape),
    past: all.filter(hasEnded).reverse().map(shape),
  });
});

// GET /api/meetings/summary  (this month, IST)
export const summary = asyncHandler(async (req, res) => {
  const month = dateKey().slice(0, 7);
  const all = await Meeting.find({ teamId: req.teamId }).limit(500);
  const held = all.filter((m) => hasEnded(m) && dateKey(m.startTime).slice(0, 7) === month);

  const totalMeetings = held.length;
  const totalAttendance = held.reduce((s, m) => s + m.attended.length, 0);
  res.json({
    totalMeetings,
    totalAttendance,
    averageAttendance: totalMeetings ? Math.round((totalAttendance / totalMeetings) * 10) / 10 : 0,
    totalMinutes: held.reduce((s, m) => s + m.durationMin, 0),
    mockInterviews: held.filter((m) => m.type === "mock").length,
    teamSize: (await memberIds(req.teamId)).length,
  });
});

// POST /api/meetings
export const schedule = asyncHandler(async (req, res) => {
  const body = req.body;
  if (body.startTime.getTime() < Date.now() - 5 * 60000) throw new AppError("Please pick a time in the future.", 400);

  const team = await getTeamMembers(req.teamId);
  const teamIds = new Set(team.map((m) => String(m.userId)));
  const invited = new Set((body.invited.length ? body.invited : [...teamIds]).map(String));
  invited.add(String(req.user._id));
  for (const id of invited) if (!teamIds.has(id)) throw new AppError("You can only invite members of your team.", 400);

  // The person can paste a Meet link. If not, a link is created through Google Calendar (when connected).
  let meetLink = body.meetLink;
  let calendarEventId = "";
  if (!meetLink) {
    const user = await User.findById(req.user._id).select("+google.refreshToken");
    if (user.google?.refreshToken) {
      const attendees = await User.find({ _id: { $in: [...invited] } }).select("email");
      const event = await createMeetEvent(user, {
        title: body.title,
        description: body.agenda,
        startTime: body.startTime,
        durationMins: body.durationMin,
        attendeeEmails: attendees.map((a) => a.email).filter((e) => e !== user.email),
      });
      meetLink = event.meetLink;
      calendarEventId = event.eventId;
    } else {
      // First meeting: ask for the Calendar permission now (not at login)
      throw new AppError("Connect Google Calendar to create a Meet link.", 409, { authUrl: getAuthUrl(req.user._id, "meetings") }, "CALENDAR_NOT_CONNECTED");
    }
  }

  const meeting = await Meeting.create({
    teamId: req.teamId,
    title: body.title,
    type: body.type,
    startTime: body.startTime,
    durationMin: body.durationMin,
    meetLink,
    calendarEventId,
    linkedContest: body.linkedContest,
    agenda: body.agenda,
    invited: [...invited],
    createdBy: req.user._id,
  });

  await notify([...invited].filter((id) => id !== String(req.user._id)), {
    type: "meeting_scheduled",
    title: `New meeting: ${body.title}`,
    body: `${req.user.name} scheduled it for ${body.startTime.toUTCString()}.${meetLink ? `\nJoin: ${meetLink}` : ""}`,
    link: "/meetings",
    emailKey: "meetingReminder",
  });
  await logActivity(req.teamId, req.user._id, "meeting", `scheduled ${body.title}`);

  res.status(201).json(shape(meeting));
});

// PUT /api/meetings/:id/notes  (anyone in the team; used for the text and for ticking action items)
export const saveNotes = asyncHandler(async (req, res) => {
  const m = await loadMeeting(req.params.id, req.teamId);
  m.notes = { learned: req.body.learned, actionItems: req.body.actionItems };
  // The person who writes the notes was there
  if (!m.attended.some((id) => String(id) === String(req.user._id))) m.attended.push(req.user._id);
  await m.save();
  res.json(shape(m));
});

// POST /api/meetings/:id/attend  (marks the caller as present, for a future "I attended" button)
export const attend = asyncHandler(async (req, res) => {
  const m = await loadMeeting(req.params.id, req.teamId);
  if (!m.attended.some((id) => String(id) === String(req.user._id))) m.attended.push(req.user._id);
  await m.save();
  res.json(shape(m));
});

// GET /api/meetings/:id/ics
export const downloadIcs = asyncHandler(async (req, res) => {
  const m = await loadMeeting(req.params.id, req.teamId);
  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="meeting-${m._id}.ics"`);
  res.send(buildIcs({ ...m.toObject(), durationMins: m.durationMin, description: m.agenda }));
});

// GET /api/meetings/google/connect?returnTo=settings|meetings  -> { url }
export const googleConnect = asyncHandler(async (req, res) => {
  res.json({ url: getAuthUrl(req.user._id, req.query.returnTo === "meetings" ? "meetings" : "settings") });
});

// GET /api/meetings/google/callback  (Google sends the browser here; the signed state identifies the user)
export const googleCallback = async (req, res) => {
  let returnTo = "settings";
  try {
    if (req.query.error || !req.query.code || !req.query.state) return res.redirect(`${env.CLIENT_URL}/${returnTo}?calendar=denied`);
    returnTo = await handleCallback(String(req.query.code), String(req.query.state));
    return res.redirect(`${env.CLIENT_URL}/${returnTo}?calendar=connected`);
  } catch (err) {
    console.error("Calendar connect failed:", err.message);
    return res.redirect(`${env.CLIENT_URL}/${returnTo}?calendar=error`);
  }
};
