import { REFRESH_COOLDOWN_MS } from "../config/constants.js";
import { Profile } from "../models/Profile.js";
import { PlatformData } from "../models/Platform.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { refreshUser } from "../services/platforms/index.js";

// GET /api/profile/platforms  (status + "last updated" per platform)
export const platformStatus = asyncHandler(async (req, res) => {
  const docs = await PlatformData.find({ userId: req.user._id }).select("-calendar -contestHistory").lean();
  res.json({
    success: true,
    platforms: Object.fromEntries(docs.map((d) => [d.platform, { username: d.username, status: d.status, lastUpdated: d.lastUpdated || null, error: d.lastError, latest: d.latest }])),
  });
});

// POST /api/profile/refresh  (manual refresh with a cooldown)
export const refreshProfile = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ userId: req.user._id });
  if (!profile) throw new AppError("Complete your profile first", 400);

  const last = profile.lastManualRefreshAt?.getTime() || 0;
  const wait = REFRESH_COOLDOWN_MS - (Date.now() - last);
  if (wait > 0) {
    const seconds = Math.ceil(wait / 1000);
    res.set("Retry-After", String(seconds));
    throw new AppError(`Please wait ${Math.ceil(seconds / 60)} minute(s) before refreshing again`, 429, { retryAfterSeconds: seconds });
  }

  profile.lastManualRefreshAt = new Date();
  await profile.save();
  res.json({ success: true, platforms: await refreshUser(req.user._id) });
});
