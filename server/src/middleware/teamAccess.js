import { TeamMember } from "../models/Team.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// For routes with /teams/:id/... Sets req.membership. Non-members get 403.
export const teamMember = asyncHandler(async (req, _res, next) => {
  const membership = await TeamMember.findOne({ teamId: req.params.id, userId: req.user._id });
  if (!membership) throw new AppError("You are not a member of this team", 403);
  req.membership = membership;
  next();
});

export const teamAdmin = asyncHandler(async (req, _res, next) => {
  const membership = await TeamMember.findOne({ teamId: req.params.id, userId: req.user._id });
  if (!membership) throw new AppError("You are not a member of this team", 403);
  if (membership.role !== "admin") throw new AppError("Only the team admin can do this", 403);
  req.membership = membership;
  next();
});
