import { PLATFORMS } from "../../config/constants.js";
import { Profile } from "../../models/Profile.js";
import { PlatformData, PlatformSnapshot } from "../../models/Platform.js";
import { ContestResult } from "../../models/Contest.js";
import { ensureContestFromHistory, isTeamContestTitle } from "../contestInfo.js";
import { trackSolves } from "../solveTracker.js";
import { dateKey } from "../../utils/ist.js";
import { fetchLeetCodeProfile } from "./leetcode.js";
import { fetchCodeforcesProfile } from "./codeforces.js";
import { fetchGithubProfile } from "./github.js";
import { fetchCodeChefProfile } from "./codechef.js";

const FETCHERS = {
  leetcode: fetchLeetCodeProfile,
  codeforces: fetchCodeforcesProfile,
  codechef: fetchCodeChefProfile,
  github: fetchGithubProfile,
};

// The member's contest history becomes contests + results (LeetCode weekly / biweekly only)
async function syncContestResults(userId, platform, history) {
  if (platform !== "leetcode") return;
  for (const h of history) {
    if (!isTeamContestTitle(h.title)) continue;
    const contest = await ensureContestFromHistory(h);
    await ContestResult.updateOne(
      { contestId: contest._id, userId },
      {
        $set: {
          rank: h.rank ?? null,
          rating: h.rating ?? null,
          problemsSolved: h.problemsSolved ?? null,
          finishMins: h.finishMins ?? null,
          ratingChange: h.ratingChange ?? null,
          score: h.problemsSolved ?? null,
        },
      },
      { upsert: true }
    );
  }
}

export async function refreshPlatform(userId, platform, username) {
  const doc = (await PlatformData.findOne({ userId, platform })) || new PlatformData({ userId, platform });
  doc.username = username || "";

  if (!username) {
    doc.status = "missing";
    doc.lastError = "";
    await doc.save();
    return doc;
  }

  try {
    const r = await FETCHERS[platform](username);
    doc.status = "ok";
    doc.lastError = "";
    doc.lastUpdated = new Date();
    doc.latest = { solved: r.solved, rating: r.rating, topicCounts: r.topicCounts, extra: r.extra };
    doc.calendar = r.calendar || {};
    doc.contestHistory = r.contestHistory || [];
    await doc.save();

    if (r.solved) {
      await PlatformSnapshot.updateOne(
        { userId, platform, date: dateKey() },
        { $set: { solved: r.solved, rating: r.rating, topicCounts: r.topicCounts } },
        { upsert: true }
      );
    }
    if (r.contestHistory?.length) await syncContestResults(userId, platform, r.contestHistory);
    if (platform === "leetcode") await trackSolves(userId, username).catch((e) => console.error("[tracker]", e.message));
  } catch (err) {
    // Keep the last cached data; only record the error
    doc.status = "error";
    doc.lastError = String(err.message).slice(0, 200);
    await doc.save();
    console.error(`[refresh] ${platform}/${username}: ${err.message}`);
  }
  return doc;
}

export async function refreshUser(userId) {
  const profile = await Profile.findOne({ userId }).lean();
  const out = {};
  for (const platform of PLATFORMS) {
    const doc = await refreshPlatform(userId, platform, profile?.[platform] || "");
    out[platform] = { username: doc.username, status: doc.status, lastUpdated: doc.lastUpdated || null, error: doc.lastError };
  }
  // Imported lazily to avoid a circular import
  const { evaluateBadges } = await import("../badges.js");
  evaluateBadges(userId).catch((e) => console.error("Badge check failed:", e.message));
  return out;
}
