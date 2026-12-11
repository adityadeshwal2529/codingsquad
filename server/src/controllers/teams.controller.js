import { z } from "zod";
import { env } from "../config/env.js";
import { Team, TeamMember } from "../models/Team.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateInviteCode, isValidCodeFormat, normalizeCode } from "../services/inviteCode.js";
import { getMembership, getTeamMembers, memberIds } from "../services/membership.js";
import { logActivity } from "../services/activity.js";
import { notify } from "../services/notify.js";
import { joinTeamRoom, leaveTeamRoom } from "../utils/realtime.js";

export const createTeamSchema = z.object({ name: z.string().trim().min(2, "Team name is too short").max(60) });
export const joinSchema = z.object({ code: z.string().trim().min(1, "Invite code is required").max(20) });
export const settingsSchema = z
  .object({
    name: z.string().trim().min(2).max(60).optional(),
    hideBottomRank: z.boolean().optional(),
    penaltyWheelEnabled: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Nothing to update" });

async function uniqueCode() {
  for (let i = 0; i < 5; i++) {
    const code = generateInviteCode();
    if (!(await Team.exists({ inviteCode: code }))) return code;
  }
  throw new AppError("Could not generate an invite code, please try again", 500);
}

async function teamPayload(team, role) {
  const members = await getTeamMembers(team._id);
  return {
    id: team._id,
    name: team.name,
    role, // the logged-in user's role in this team
    adminId: team.adminId,
    inviteCode: team.inviteCode,
    inviteLink: `${env.CLIENT_URL}/join/${team.inviteCode}`,
    memberCount: members.length,
    penaltyWheelEnabled: team.penaltyWheelEnabled,
    settings: team.settings,
    members: members.map((m) => ({
      userId: m.userId,
      name: m.user.name,
      photoUrl: m.user.photoUrl || "",
      role: m.role,
      joinedAt: m.joinedAt,
    })),
  };
}

// POST /api/teams
export const createTeam = asyncHandler(async (req, res) => {
  if (await getMembership(req.user._id)) throw new AppError("You are already in a team", 409, undefined, "ALREADY_MEMBER");

  const team = await Team.create({ name: req.body.name, adminId: req.user._id, inviteCode: await uniqueCode() });
  await TeamMember.create({ teamId: team._id, userId: req.user._id, role: "admin" });
  joinTeamRoom(req.user._id, team._id);
  await logActivity(team._id, req.user._id, "team_created", `created the team "${team.name}"`);

  res.status(201).json({ success: true, team: await teamPayload(team, "admin") });
});

// POST /api/teams/join  { code }   (rate limited in routes)
export const joinTeam = asyncHandler(async (req, res) => {
  const code = normalizeCode(req.body.code);
  // Same message for malformed and unknown codes, so guessing leaks nothing
  const invalid = new AppError("Invalid invite code", 404, undefined, "NOT_FOUND");
  if (!isValidCodeFormat(code)) throw invalid;

  if (await getMembership(req.user._id)) throw new AppError("You are already in a team", 409, undefined, "ALREADY_MEMBER");

  const team = await Team.findOne({ inviteCode: code });
  if (!team) throw invalid;

  if ((await TeamMember.countDocuments({ teamId: team._id })) >= team.maxMembers) {
    throw new AppError("This team is full", 403, undefined, "TEAM_FULL");
  }

  const member = await TeamMember.create({ teamId: team._id, userId: req.user._id, role: "member" });

  // Two people joining at the same moment: re-check after inserting
  if ((await TeamMember.countDocuments({ teamId: team._id })) > team.maxMembers) {
    await TeamMember.deleteOne({ _id: member._id });
    throw new AppError("This team is full", 403, undefined, "TEAM_FULL");
  }

  joinTeamRoom(req.user._id, team._id);
  await logActivity(team._id, req.user._id, "member_joined", "joined the team");
  const others = (await memberIds(team._id)).filter((id) => String(id) !== String(req.user._id));
  await notify(others, { type: "member_joined", title: `${req.user.name} joined ${team.name}`, link: "/dashboard" });

  res.status(201).json({ success: true, team: await teamPayload(team, "member") });
});

// GET /api/teams/me
export const myTeam = asyncHandler(async (req, res) => {
  const membership = await getMembership(req.user._id);
  if (!membership) return res.json({ success: true, team: null });
  const team = await Team.findById(membership.teamId);
  res.json({ success: true, team: await teamPayload(team, membership.role), role: membership.role });
});

// GET /api/teams/:id
export const getTeam = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (!team) throw new AppError("Team not found", 404);
  res.json({ success: true, team: await teamPayload(team, req.membership.role), role: req.membership.role });
});

// PATCH /api/teams/:id/settings  (admin)
export const updateSettings = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  const { name, hideBottomRank, penaltyWheelEnabled } = req.body;

  if (name !== undefined) team.name = name;
  if (hideBottomRank !== undefined) team.settings.hideBottomRank = hideBottomRank;
  if (penaltyWheelEnabled !== undefined && penaltyWheelEnabled !== team.penaltyWheelEnabled) {
    team.penaltyWheelEnabled = penaltyWheelEnabled;
    team.penaltyConsents = []; // every member must accept again
    if (penaltyWheelEnabled) {
      await notify(await memberIds(team._id), {
        type: "penalty_consent",
        title: "Penalty Wheel proposed",
        body: "Your admin switched on the Penalty Wheel. It starts only when every member accepts.",
        link: "/settings",
      });
    }
  }
  await team.save();
  res.json({ success: true, team: await teamPayload(team, "admin") });
});

// POST /api/teams/:id/regenerate-code  (admin) - the old code stops working
export const regenerateCode = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  team.inviteCode = await uniqueCode();
  await team.save();
  res.json({ success: true, inviteCode: team.inviteCode, inviteLink: `${env.CLIENT_URL}/join/${team.inviteCode}` });
});

// DELETE /api/teams/:id/members/:userId  (admin)
export const removeMember = asyncHandler(async (req, res) => {
  const { id, userId } = req.params;
  if (String(userId) === String(req.user._id)) throw new AppError("The admin cannot remove themselves", 400);

  const removed = await TeamMember.findOneAndDelete({ teamId: id, userId });
  if (!removed) throw new AppError("That person is not in this team", 404);

  leaveTeamRoom(userId, id);
  await notify([userId], { type: "removed", title: "You were removed from the team", link: "/team" });
  await logActivity(id, userId, "member_removed", "was removed from the team");
  res.json({ success: true });
});

// POST /api/teams/:id/leave  (members; the admin cannot leave)
export const leaveTeam = asyncHandler(async (req, res) => {
  if (req.membership.role === "admin") throw new AppError("The admin cannot leave the team", 400);
  await TeamMember.deleteOne({ _id: req.membership._id });
  leaveTeamRoom(req.user._id, req.params.id);
  await logActivity(req.params.id, req.user._id, "member_left", "left the team");
  res.json({ success: true });
});
