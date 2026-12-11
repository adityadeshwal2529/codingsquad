import { z } from "zod";
import { PENALTY_SUGGESTIONS } from "../config/constants.js";
import { Team } from "../models/Team.js";
import { Penalty, PenaltyHistory } from "../models/Weekly.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { wheelState } from "../services/penaltyWheel.js";
import { getTeamMembers } from "../services/membership.js";
import { logActivity } from "../services/activity.js";

export const penaltySchema = z.object({ text: z.string().trim().min(3, "Penalty is too short").max(120) });
export const consentSchema = z.object({ accept: z.boolean() });

// GET /api/teams/:id/penalties
export const listPenalties = asyncHandler(async (req, res) => {
  const [team, penalties] = await Promise.all([Team.findById(req.params.id), Penalty.find({ teamId: req.params.id }).sort({ createdAt: 1 }).lean()]);
  const state = await wheelState(team);
  res.json({
    success: true,
    wheel: { ...state, myConsent: team.penaltyConsents.some((id) => String(id) === String(req.user._id)) },
    penalties: penalties.map((p) => ({ id: p._id, text: p.text, addedBy: p.addedBy, canDelete: String(p.addedBy) === String(req.user._id) || req.membership.role === "admin" })),
    suggestions: PENALTY_SUGGESTIONS,
  });
});

// POST /api/teams/:id/penalties
export const addPenalty = asyncHandler(async (req, res) => {
  if ((await Penalty.countDocuments({ teamId: req.params.id })) >= 20) throw new AppError("The penalty list is full (20)", 400);
  const penalty = await Penalty.create({ teamId: req.params.id, text: req.body.text, addedBy: req.user._id });
  res.status(201).json({ success: true, penalty });
});

// DELETE /api/teams/:id/penalties/:penaltyId  (the person who added it, or the admin)
export const deletePenalty = asyncHandler(async (req, res) => {
  const penalty = await Penalty.findOne({ _id: req.params.penaltyId, teamId: req.params.id });
  if (!penalty) throw new AppError("Penalty not found", 404);
  if (String(penalty.addedBy) !== String(req.user._id) && req.membership.role !== "admin") {
    throw new AppError("Only the person who added it or the admin can delete this", 403);
  }
  await penalty.deleteOne();
  res.json({ success: true });
});

// POST /api/teams/:id/penalty-wheel/consent  { accept }
export const consent = asyncHandler(async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (!team.penaltyWheelEnabled) throw new AppError("The Penalty Wheel is not switched on for this team", 400);

  const has = team.penaltyConsents.some((id) => String(id) === String(req.user._id));
  if (req.body.accept && !has) team.penaltyConsents.push(req.user._id);
  if (!req.body.accept && has) team.penaltyConsents = team.penaltyConsents.filter((id) => String(id) !== String(req.user._id));
  await team.save();

  const state = await wheelState(team);
  if (req.body.accept && state.active) {
    await logActivity(team._id, null, "penalty_active", "The Penalty Wheel is now active, everyone accepted");
  }
  res.json({ success: true, wheel: state });
});

// GET /api/teams/:id/penalty-history
export const history = asyncHandler(async (req, res) => {
  const [rows, members] = await Promise.all([PenaltyHistory.find({ teamId: req.params.id }).sort({ weekStart: -1 }).limit(30).lean(), getTeamMembers(req.params.id)]);
  const nameOf = new Map(members.map((m) => [String(m.userId), m.user.name]));
  res.json({
    success: true,
    history: rows.map((r) => ({ id: r._id, weekStart: r.weekStart, userId: r.userId, name: nameOf.get(String(r.userId)) || "Former member", text: r.text, createdAt: r.createdAt })),
  });
});
