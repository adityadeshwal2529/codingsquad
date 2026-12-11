import { TeamMember } from "../models/Team.js";
import { AppError } from "../utils/AppError.js";

export const getMembership = (userId) => TeamMember.findOne({ userId });

export async function requireMembership(userId) {
  const m = await getMembership(userId);
  if (!m) throw new AppError("You are not in a team yet", 403);
  return m;
}

// Membership AND the resource must belong to the same team
export async function requireTeamAccess(userId, teamId) {
  const m = await requireMembership(userId);
  if (String(m.teamId) !== String(teamId)) throw new AppError("You do not have access to this", 403);
  return m;
}

// [{ userId, role, joinedAt, user: { _id, name, photoUrl } }]
export async function getTeamMembers(teamId) {
  const rows = await TeamMember.find({ teamId }).sort({ joinedAt: 1 }).populate("userId", "name photoUrl").lean();
  return rows
    .filter((r) => r.userId)
    .map((r) => ({ userId: r.userId._id, role: r.role, joinedAt: r.joinedAt, user: r.userId }));
}

export const memberIds = async (teamId) => (await TeamMember.find({ teamId }).select("userId").lean()).map((m) => m.userId);
