import { z } from "zod";
import { PLATFORMS } from "../config/constants.js";
import { Profile } from "../models/Profile.js";
import { Team, TeamMember } from "../models/Team.js";
import { User } from "../models/User.js";
import { PlatformData, PlatformSnapshot } from "../models/Platform.js";
import { ContestResult, ContestRsvp } from "../models/Contest.js";
import { Doubt, DoubtReply } from "../models/Doubt.js";
import { Meeting } from "../models/Meeting.js";
import { ContestDraft, Goal, Note, PostMortem, RevisionItem } from "../models/Practice.js";
import { PotdEntry } from "../models/Potd.js";
import { SolvedProblem } from "../models/Solved.js";
import { Activity, EmailLog, Notification, UserBadge } from "../models/Engagement.js";
import { LeaveRequest, LeaveVote, TeamLeave } from "../models/Leave.js";
import { Penalty, PenaltyHistory, WeeklyScore } from "../models/Weekly.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { clearAuthCookie } from "../utils/token.js";
import { leaveTeamRoom } from "../utils/realtime.js";
import { generateInviteCode } from "../services/inviteCode.js";
import { getTeamMembers, memberIds } from "../services/membership.js";
import { notify } from "../services/notify.js";
import { logActivity } from "../services/activity.js";
import { refreshPlatform as refreshOnePlatform, refreshUser } from "../services/platforms/index.js";
import { profileSchema as profileFieldsSchema } from "./profile.controller.js";

const REQUIRED = ["leetcode", "linkedinUrl", "year", "branch"];

// ---------- validation ----------
const bool = z.boolean().optional();
export const sectionSchemas = {
  profile: profileFieldsSchema,
  notifications: z.object({
    contestReminder: bool,
    potdReminder: bool,
    meetingReminder: bool,
    newDoubt: bool,
    doubtReply: bool,
    weeklySummary: bool,
    contestLeadMinutes: z.number().int().min(5).max(1440).optional(),
  }),
  privacy: z.object({ showRating: bool, showSolved: bool, showTopics: bool, showHeatmap: bool, showStreak: bool }),
  team: z.object({ name: z.string().trim().min(2, "Team name is too short").max(60).optional(), streakRule: z.enum(["soft", "strict"]).optional() }),
};
export const passwordSchema = z.object({ current: z.string().optional(), next: z.string().optional() });

// ---------- section builders (same shape as the frontend settings page) ----------
const profileSection = (user, p) => ({
  name: user.name,
  photoUrl: user.photoUrl || "",
  year: p?.year || "",
  branch: p?.branch || "",
  leetcode: p?.leetcode || "",
  codeforces: p?.codeforces || "",
  codechef: p?.codechef || "",
  github: p?.github || "",
  linkedin: p?.linkedinUrl || "",
});

const notificationsSection = (user) => {
  const e = user.emailPrefs || {};
  return {
    contestReminder: e.contestReminder !== false,
    potdReminder: e.potdReminder !== false,
    meetingReminder: e.meetingReminder !== false,
    newDoubt: e.newDoubt !== false,
    doubtReply: e.doubtReply !== false,
    weeklySummary: e.weeklySummary !== false,
    contestLeadMinutes: e.contestLeadMinutes ?? 60,
  };
};

const privacySection = (p) => {
  const v = p?.privacy || {};
  return { showRating: v.showRating !== false, showSolved: v.showSolved !== false, showTopics: v.showTopics !== false, showHeatmap: v.showHeatmap !== false, showStreak: v.showStreak !== false };
};

async function teamSection(team, userId) {
  const [members, profiles] = await Promise.all([getTeamMembers(team._id), Profile.find({ userId: { $in: (await memberIds(team._id)) } }).select("userId year").lean()]);
  const yearOf = new Map(profiles.map((p) => [String(p.userId), p.year]));
  return {
    id: String(team._id),
    name: team.name,
    inviteCode: team.inviteCode,
    isAdmin: String(team.adminId) === String(userId),
    streakRule: team.settings?.streakRule || "soft",
    members: members.map((m) => ({ id: String(m.userId), name: m.user.name, year: yearOf.get(String(m.userId)) || "", role: m.role })),
  };
}

async function requireAdminTeam(req) {
  const team = await Team.findById(req.teamId);
  if (!team || String(team.adminId) !== String(req.user._id)) throw new AppError("Only the team admin can do this.", 403);
  return team;
}

// GET /api/settings
export const getSettings = asyncHandler(async (req, res) => {
  const [profile, team, datas] = await Promise.all([
    Profile.findOne({ userId: req.user._id }).lean(),
    Team.findById(req.teamId),
    PlatformData.find({ userId: req.user._id }).select("platform status lastUpdated").lean(),
  ]);

  const platforms = {};
  for (const p of PLATFORMS) {
    const d = datas.find((x) => x.platform === p);
    platforms[p] = {
      status: !profile?.[p] ? "missing" : d?.status === "error" ? "error" : "ok",
      lastUpdated: d?.lastUpdated ? d.lastUpdated.toISOString() : null,
    };
  }

  res.json({
    profile: profileSection(req.user, profile),
    notifications: notificationsSection(req.user),
    privacy: privacySection(profile),
    accounts: { platforms, calendarConnected: Boolean(req.user.google?.calendarConnected) },
    team: await teamSection(team, req.user._id),
    account: { email: req.user.email, authMethod: "google" },
  });
});

// PATCH /api/settings/:section
export const saveSection = asyncHandler(async (req, res) => {
  const { section } = req.params;
  const schema = sectionSchemas[section];
  if (!schema) throw new AppError("Unknown settings section", 404);

  if (section === "profile") {
    const data = sectionSchemas.profile.parse({ ...req.body, linkedinUrl: req.body.linkedin ?? req.body.linkedinUrl });
    const { name, photoUrl, privacy: _ignored, ...fields } = data;

    const profile = (await Profile.findOne({ userId: req.user._id })) || new Profile({ userId: req.user._id });
    const before = PLATFORMS.map((p) => profile[p]).join("|");
    Object.assign(profile, fields);

    const missing = REQUIRED.filter((k) => !profile[k]);
    if (missing.length) throw new AppError("Please fill all the required fields", 400, missing.map((field) => ({ field, message: "This field is required" })));
    await profile.save();

    if (name !== undefined) req.user.name = name;
    if (photoUrl !== undefined) req.user.photoUrl = photoUrl || "";
    await req.user.save();

    // New usernames: load their data right away
    if (before !== PLATFORMS.map((p) => profile[p]).join("|")) refreshUser(req.user._id).catch(() => {});
    return res.json(profileSection(req.user, profile));
  }

  const values = schema.parse(req.body);

  if (section === "notifications") {
    for (const [k, v] of Object.entries(values)) req.user.emailPrefs[k] = v;
    await req.user.save();
    return res.json(notificationsSection(req.user));
  }

  if (section === "privacy") {
    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) throw new AppError("Complete your profile first", 400);
    for (const [k, v] of Object.entries(values)) profile.privacy[k] = v;
    await profile.save();
    return res.json(privacySection(profile));
  }

  // team: name and streak rule (admin only)
  const team = await requireAdminTeam(req);
  if (values.name !== undefined) team.name = values.name;
  if (values.streakRule !== undefined) team.settings.streakRule = values.streakRule;
  await team.save();
  res.json(await teamSection(team, req.user._id));
});

// POST /api/settings/platforms/:platform/refresh
export const refreshPlatform = asyncHandler(async (req, res) => {
  const { platform } = req.params;
  if (!PLATFORMS.includes(platform)) throw new AppError("Unknown platform", 404);

  const profile = await Profile.findOne({ userId: req.user._id }).lean();
  if (!profile?.[platform]) throw new AppError("Add a username in Profile first.", 400);

  const doc = await refreshOnePlatform(req.user._id, platform, profile[platform]);
  if (doc.status === "error") throw new AppError(doc.lastError || "Could not refresh this platform right now.", 502);
  res.json({ status: "ok", lastUpdated: doc.lastUpdated ? doc.lastUpdated.toISOString() : null });
});

// DELETE /api/settings/calendar
export const disconnectCalendar = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $set: { "google.calendarConnected": false }, $unset: { "google.refreshToken": 1 } });
  res.json({ connected: false });
});

// POST /api/settings/team/regenerate-code  (admin)
export const regenerateCode = asyncHandler(async (req, res) => {
  const team = await requireAdminTeam(req);
  for (let i = 0; i < 5; i++) {
    const code = generateInviteCode();
    if (!(await Team.exists({ inviteCode: code }))) {
      team.inviteCode = code; // the old code stops working
      await team.save();
      return res.json(await teamSection(team, req.user._id));
    }
  }
  throw new AppError("Could not generate an invite code, please try again", 500);
});

// DELETE /api/settings/team/members/:userId  (admin)
export const removeMember = asyncHandler(async (req, res) => {
  const team = await requireAdminTeam(req);
  if (String(req.params.userId) === String(req.user._id)) throw new AppError("The admin cannot remove themselves.", 400);

  const removed = await TeamMember.findOneAndDelete({ teamId: team._id, userId: req.params.userId });
  if (!removed) throw new AppError("That person is not in this team.", 404);

  leaveTeamRoom(req.params.userId, team._id);
  await notify([req.params.userId], { type: "removed", title: `You were removed from ${team.name}`, link: "/team" });
  await logActivity(team._id, req.params.userId, "member_removed", "was removed from the team");
  res.json(await teamSection(team, req.user._id));
});

// POST /api/settings/team/leave
export const leaveTeam = asyncHandler(async (req, res) => {
  if (req.membership.role === "admin") throw new AppError("The admin cannot leave the team. Delete the team instead.", 400);
  await TeamMember.deleteOne({ _id: req.membership._id });
  leaveTeamRoom(req.user._id, req.teamId);
  await logActivity(req.teamId, req.user._id, "member_left", "left the team");
  res.json({ left: true });
});

// Deletes everything that belongs to a team (the members' own accounts stay)
async function deleteTeamData(team) {
  const teamId = team._id;
  const doubtIds = (await Doubt.find({ teamId }).select("_id").lean()).map((d) => d._id);
  const requestIds = (await LeaveRequest.find({ teamId }).select("_id").lean()).map((r) => r._id);

  await Promise.all([
    DoubtReply.deleteMany({ doubtId: { $in: doubtIds } }),
    Doubt.deleteMany({ teamId }),
    PotdEntry.deleteMany({ teamId }),
    Meeting.deleteMany({ teamId }),
    Activity.deleteMany({ teamId }),
    PostMortem.deleteMany({ teamId }),
    WeeklyScore.deleteMany({ teamId }),
    Penalty.deleteMany({ teamId }),
    PenaltyHistory.deleteMany({ teamId }),
    Goal.deleteMany({ teamId }),
    LeaveVote.deleteMany({ requestId: { $in: requestIds } }),
    LeaveRequest.deleteMany({ teamId }),
    TeamLeave.deleteMany({ teamId }),
    TeamMember.deleteMany({ teamId }),
  ]);
  await team.deleteOne();
}

// DELETE /api/settings/team  (admin)
export const deleteTeam = asyncHandler(async (req, res) => {
  const team = await requireAdminTeam(req);
  const others = (await memberIds(team._id)).filter((id) => String(id) !== String(req.user._id));
  await notify(others, { type: "team_deleted", title: `${team.name} was deleted by the admin`, link: "/team" });
  for (const id of await memberIds(team._id)) leaveTeamRoom(id, team._id);
  await deleteTeamData(team);
  res.json({ deleted: true });
});

// POST /api/settings/change-password  (Google accounts have no password)
export const changePassword = asyncHandler(async () => {
  throw new AppError("You sign in with Google, so there is no password to change.", 400);
});

// DELETE /api/settings/account
export const deleteAccount = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const team = await Team.findById(req.teamId);

  if (team && String(team.adminId) === String(userId)) {
    if ((await memberIds(team._id)).length > 1) throw new AppError("You are the team admin. Remove the other members or delete the team first.", 409);
    await deleteTeamData(team);
  } else {
    await TeamMember.deleteOne({ userId });
  }

  const myDoubts = (await Doubt.find({ authorId: userId }).select("_id").lean()).map((d) => d._id);
  await Promise.all([
    DoubtReply.deleteMany({ $or: [{ authorId: userId }, { doubtId: { $in: myDoubts } }] }),
    Doubt.deleteMany({ authorId: userId }),
    PotdEntry.deleteMany({ userId }),
    PostMortem.deleteMany({ userId }),
    ContestDraft.deleteMany({ userId }),
    ContestRsvp.deleteMany({ userId }),
    ContestResult.deleteMany({ userId }),
    RevisionItem.deleteMany({ userId }),
    Note.deleteMany({ userId }),
    Goal.deleteMany({ userId }),
    SolvedProblem.deleteMany({ userId }),
    PlatformSnapshot.deleteMany({ userId }),
    PlatformData.deleteMany({ userId }),
    Notification.deleteMany({ userId }),
    UserBadge.deleteMany({ userId }),
    EmailLog.deleteMany({ userId }),
    Activity.deleteMany({ userId }),
    Profile.deleteOne({ userId }),
    Meeting.updateMany({}, { $pull: { invited: userId, attended: userId } }),
  ]);
  await User.deleteOne({ _id: userId });

  clearAuthCookie(res);
  res.json({ deleted: true });
});
