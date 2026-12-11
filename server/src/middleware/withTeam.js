import { TeamMember } from "../models/Team.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// For routes that work on "my team" (the frontend never sends a team id).
// Sets req.membership and req.teamId.
export const withTeam = asyncHandler(async (req, _res, next) => {
  const membership = await TeamMember.findOne({ userId: req.user._id });
  if (!membership) throw new AppError("Join or create a team first", 403, undefined, "NO_TEAM");
  req.membership = membership;
  req.teamId = membership.teamId;
  next();
});
