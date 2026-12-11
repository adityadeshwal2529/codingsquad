import { z } from "zod";
import { LEAVE } from "../config/constants.js";
import { LeaveRequest, LeaveVote, TeamLeave } from "../models/Leave.js";
import { TeamMember } from "../models/Team.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { dateKey, isDateKey } from "../utils/ist.js";
import { daysInclusive, daysPerMonth, rangesOverlap, requiredApprovals } from "../services/leave.math.js";
import { getTeamMembers, memberIds, requireMembership, requireTeamAccess } from "../services/membership.js";
import { notify } from "../services/notify.js";
import { logActivity } from "../services/activity.js";

const dateField = z.string().refine(isDateKey, "Use the format YYYY-MM-DD");

export const leaveSchema = z.object({
  startDate: dateField,
  endDate: dateField,
  reason: z.string().trim().min(3, "Please give a reason").max(300),
});

export const voteSchema = z
  .object({
    decision: z.enum(["approve", "reject"]),
    rejectReason: z.string().trim().max(300).optional(),
  })
  // Rejecting requires a written reason
  .refine((v) => v.decision === "approve" || (v.rejectReason && v.rejectReason.length >= 3), {
    message: "Please write a reason for rejecting",
    path: ["rejectReason"],
  });

export const teamLeaveSchema = z.object({ startDate: dateField, endDate: dateField });

const monthsUsed = async (userId, month) => {
  const reqs = await LeaveRequest.find({ userId, status: { $in: ["pending", "approved"] }, endDate: { $gte: `${month}-01` }, startDate: { $lte: `${month}-31` } }).lean();
  return reqs.reduce((sum, r) => sum + (daysPerMonth(r.startDate, r.endDate)[month] || 0), 0);
};

// Decide a request once; notify the requester
async function finalize(request, status) {
  request.status = status;
  request.decidedAt = new Date();
  await request.save();
  await notify([request.userId], {
    type: "leave_result",
    title: status === "approved" ? "Your leave was approved" : "Your leave request was rejected",
    body: `${request.startDate} to ${request.endDate}`,
    link: "/leaves",
    emailKey: "leave",
  });
  await logActivity(request.teamId, request.userId, "leave", `leave ${status} (${request.startDate} to ${request.endDate})`);
}

// Used by the deadline job: unanswered requests are rejected automatically
export async function rejectExpiredRequests() {
  const expired = await LeaveRequest.find({ status: "pending", deadline: { $lte: new Date() } });
  for (const r of expired) await finalize(r, "rejected");
  return expired.length;
}

// POST /api/leave
export const createLeave = asyncHandler(async (req, res) => {
  const membership = await requireMembership(req.user._id);
  const { startDate, endDate, reason } = req.body;

  if (startDate < dateKey()) throw new AppError("Leave cannot start in the past", 400);
  if (endDate < startDate) throw new AppError("End date must be on or after the start date", 400);

  const days = daysInclusive(startDate, endDate);
  if (days > LEAVE.maxDaysPerMonth) throw new AppError(`You can take at most ${LEAVE.maxDaysPerMonth} leave days a month`, 400);

  const eligible = (await TeamMember.countDocuments({ teamId: membership.teamId })) - 1;
  if (eligible < 1) throw new AppError("You need at least one teammate to vote on your leave", 400);

  // Monthly limit: 3 days, taken together or split
  for (const [month, n] of Object.entries(daysPerMonth(startDate, endDate))) {
    const used = await monthsUsed(req.user._id, month);
    if (used + n > LEAVE.maxDaysPerMonth) {
      throw new AppError(`Only ${Math.max(0, LEAVE.maxDaysPerMonth - used)} leave day(s) left for ${month}`, 400);
    }
  }

  const clash = await LeaveRequest.find({ userId: req.user._id, status: { $in: ["pending", "approved"] } }).lean();
  if (clash.some((c) => rangesOverlap(startDate, endDate, c.startDate, c.endDate))) {
    throw new AppError("You already have a leave request for these dates", 409);
  }

  const request = await LeaveRequest.create({
    userId: req.user._id,
    teamId: membership.teamId,
    startDate,
    endDate,
    days,
    reason,
    deadline: new Date(Date.now() + LEAVE.voteWindowHours * 3600000),
    eligibleVoters: eligible,
    requiredApprovals: requiredApprovals(eligible),
  });

  const voters = (await memberIds(membership.teamId)).filter((id) => String(id) !== String(req.user._id));
  await notify(voters, {
    type: "leave_request",
    title: `${req.user.name} requested leave`,
    body: `${startDate} to ${endDate}\nReason: ${reason}\nPlease vote within ${LEAVE.voteWindowHours} hours.`,
    link: "/leaves",
    emailKey: "leave",
  });
  await logActivity(membership.teamId, req.user._id, "leave", `requested leave (${startDate} to ${endDate})`);

  res.status(201).json({ success: true, request });
});

// POST /api/leave/:id/vote
export const vote = asyncHandler(async (req, res) => {
  const request = await LeaveRequest.findById(req.params.id);
  if (!request) throw new AppError("Leave request not found", 404);
  await requireTeamAccess(req.user._id, request.teamId);

  if (String(request.userId) === String(req.user._id)) throw new AppError("You cannot vote on your own request", 403);
  if (request.status !== "pending") throw new AppError("Voting on this request is closed", 409);
  if (request.deadline <= new Date()) {
    await finalize(request, "rejected"); // deadline passed without enough approvals
    throw new AppError("The voting time is over, this request was rejected", 409);
  }

  try {
    await LeaveVote.create({
      requestId: request._id,
      voterId: req.user._id,
      decision: req.body.decision,
      rejectReason: req.body.decision === "reject" ? req.body.rejectReason : "",
    });
  } catch (err) {
    if (err.code === 11000) throw new AppError("You have already voted on this request", 409);
    throw err;
  }

  const [approvals, rejections] = await Promise.all([
    LeaveVote.countDocuments({ requestId: request._id, decision: "approve" }),
    LeaveVote.countDocuments({ requestId: request._id, decision: "reject" }),
  ]);

  if (approvals >= request.requiredApprovals) await finalize(request, "approved");
  // Not enough voters left to ever reach the threshold: no need to wait for the deadline
  else if (request.eligibleVoters - rejections < request.requiredApprovals) await finalize(request, "rejected");

  res.json({ success: true, status: request.status, approvals, rejections, required: request.requiredApprovals });
});

// DELETE /api/leave/:id  (cancel your own pending request)
export const cancelLeave = asyncHandler(async (req, res) => {
  const request = await LeaveRequest.findOne({ _id: req.params.id, userId: req.user._id, status: "pending" });
  if (!request) throw new AppError("Pending request not found", 404);
  request.status = "cancelled";
  await request.save();
  res.json({ success: true });
});

// GET /api/teams/:id/leaves  - log of who took leave and who approved
export const listLeaves = asyncHandler(async (req, res) => {
  const teamId = req.params.id;
  const [requests, teamLeaves, members] = await Promise.all([
    LeaveRequest.find({ teamId }).sort({ createdAt: -1 }).limit(60).lean(),
    TeamLeave.find({ teamId }).sort({ startDate: -1 }).limit(20).lean(),
    getTeamMembers(teamId),
  ]);
  const nameOf = new Map(members.map((m) => [String(m.userId), m.user.name]));
  const votes = await LeaveVote.find({ requestId: { $in: requests.map((r) => r._id) } }).lean();

  const month = dateKey().slice(0, 7);
  const used = await monthsUsed(req.user._id, month);

  res.json({
    success: true,
    myUsage: { month, used, remaining: Math.max(0, LEAVE.maxDaysPerMonth - used), limit: LEAVE.maxDaysPerMonth },
    requests: requests.map((r) => {
      const mine = votes.filter((v) => String(v.requestId) === String(r._id));
      return {
        id: r._id,
        userId: r.userId,
        name: nameOf.get(String(r.userId)) || "Former member",
        startDate: r.startDate,
        endDate: r.endDate,
        days: r.days,
        reason: r.reason,
        status: r.status,
        deadline: r.deadline,
        requiredApprovals: r.requiredApprovals,
        eligibleVoters: r.eligibleVoters,
        approvedBy: mine.filter((v) => v.decision === "approve").map((v) => nameOf.get(String(v.voterId)) || "Former member"),
        rejectedBy: mine.filter((v) => v.decision === "reject").map((v) => ({ name: nameOf.get(String(v.voterId)) || "Former member", reason: v.rejectReason })),
        myVote: mine.find((v) => String(v.voterId) === String(req.user._id))?.decision || null,
        canVote: r.status === "pending" && String(r.userId) !== String(req.user._id) && !mine.some((v) => String(v.voterId) === String(req.user._id)),
      };
    }),
    teamLeaves: teamLeaves.map((t) => ({ id: t._id, startDate: t.startDate, endDate: t.endDate, createdBy: nameOf.get(String(t.createdBy)) })),
  });
});

// POST /api/teams/:id/team-leave  (admin only, up to 2 consecutive weeks)
export const createTeamLeave = asyncHandler(async (req, res) => {
  const teamId = req.params.id;
  const { startDate, endDate } = req.body;

  if (endDate < startDate) throw new AppError("End date must be on or after the start date", 400);
  if (daysInclusive(startDate, endDate) > LEAVE.maxTeamLeaveDays) throw new AppError("Team leave can be at most 2 weeks", 400);

  const others = await TeamLeave.find({ teamId }).lean();
  if (others.some((o) => rangesOverlap(startDate, endDate, o.startDate, o.endDate))) {
    throw new AppError("A team leave already covers some of these dates", 409);
  }

  const leave = await TeamLeave.create({ teamId, startDate, endDate, createdBy: req.user._id });
  await notify(await memberIds(teamId), {
    type: "team_leave",
    title: "Team-wide leave announced",
    body: `${startDate} to ${endDate}. No leaderboard or penalty for these weeks.`,
    link: "/leaves",
    emailKey: "leave",
  });
  await logActivity(teamId, req.user._id, "team_leave", `announced a team-wide leave (${startDate} to ${endDate})`);
  res.status(201).json({ success: true, teamLeave: leave });
});
