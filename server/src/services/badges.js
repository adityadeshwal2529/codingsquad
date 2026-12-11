import { BADGES } from "../config/constants.js";
import { PlatformData } from "../models/Platform.js";
import { ContestResult } from "../models/Contest.js";
import { Doubt } from "../models/Doubt.js";
import { Goal } from "../models/Practice.js";
import { UserBadge } from "../models/Engagement.js";
import { getMembership } from "./membership.js";
import { potdStreaks } from "./streaks.js";
import { notify } from "./notify.js";
import { logActivity } from "./activity.js";
import { addDays, weekStartKey } from "../utils/ist.js";

// Checks every milestone and awards the new ones. Safe to call as often as needed.
export async function evaluateBadges(userId) {
  const membership = await getMembership(userId);

  const [lc, contests, helpful] = await Promise.all([
    PlatformData.findOne({ userId, platform: "leetcode" }).select("latest").lean(),
    ContestResult.countDocuments({ userId }),
    Doubt.countDocuments({ acceptedReplyAuthorId: userId }),
  ]);
  const total = lc?.latest?.solved?.total || 0;
  const streak = membership ? (await potdStreaks(membership.teamId, [userId])).get(String(userId)) || 0 : 0;

  // Weekly goal streak: last 4 closed weeks all achieved
  const lastWeek = addDays(weekStartKey(), -7);
  const goals = await Goal.find({
    userId,
    weekStart: { $in: [0, 1, 2, 3].map((i) => addDays(lastWeek, -7 * i)) },
    achieved: true,
  }).countDocuments();

  const earned = [];
  if (total >= 50) earned.push("solved_50");
  if (total >= 100) earned.push("solved_100");
  if (total >= 250) earned.push("solved_250");
  if (streak >= 7) earned.push("potd_streak_7");
  if (streak >= 30) earned.push("potd_streak_30");
  if (contests >= 1) earned.push("first_contest");
  if (contests >= 5) earned.push("contests_5");
  if (helpful >= 5) earned.push("helpful_5");
  if (goals >= 4) earned.push("weekly_goal_4");

  const have = new Set((await UserBadge.find({ userId }).select("key").lean()).map((b) => b.key));
  const fresh = earned.filter((k) => !have.has(k));

  for (const key of fresh) {
    try {
      await UserBadge.create({ userId, key });
    } catch (err) {
      if (err.code === 11000) continue; // awarded by a parallel call
      throw err;
    }
    await notify([userId], { type: "badge", title: `New badge: ${BADGES[key].title}`, body: BADGES[key].description, link: "/profile" });
    if (membership) await logActivity(membership.teamId, userId, "badge", `earned the "${BADGES[key].title}" badge`, { key });
  }
  return fresh;
}
