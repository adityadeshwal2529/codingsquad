import { LEETCODE_TAG_TO_TOPIC } from "../config/constants.js";
import { Contest } from "../models/Contest.js";
import { PotdProblem } from "../models/Potd.js";
import { ProblemInfo, SolvedProblem } from "../models/Solved.js";
import { potdDateKey } from "../utils/ist.js";
import { fetchProblemInfo, fetchRecentAccepted } from "./platforms/leetcode.js";

const topicsFrom = (tags) => [...new Set(tags.map((t) => LEETCODE_TAG_TO_TOPIC[t]).filter(Boolean))];

async function infoFor(slug) {
  const cached = await ProblemInfo.findOne({ titleSlug: slug }).lean();
  if (cached) return cached;
  const p = await fetchProblemInfo(slug);
  return ProblemInfo.findOneAndUpdate(
    { titleSlug: slug },
    { $set: { title: p.title, difficulty: p.difficulty.toLowerCase(), topics: topicsFrom(p.tags) } },
    { upsert: true, new: true }
  ).lean();
}

// POTD (that day's problem), contest (solved during a contest) or plain practice
async function classify(slug, solvedAt) {
  if (await PotdProblem.exists({ titleSlug: slug, date: potdDateKey(solvedAt) })) return "potd";
  const from = new Date(solvedAt.getTime() - 100 * 60000);
  if (await Contest.exists({ platform: "leetcode", startTime: { $gte: from, $lte: solvedAt } })) return "contest";
  return "practice";
}

/**
 * Stores newly solved problems of a member. Runs after every refresh (every 4 hours),
 * so it keeps up as long as someone solves fewer than about 20 problems in that time.
 */
export async function trackSolves(userId, username) {
  const recent = await fetchRecentAccepted(username, 20);
  const seen = new Set();
  let added = 0;

  for (const r of recent) {
    if (seen.has(r.titleSlug)) continue;
    seen.add(r.titleSlug);
    if (await SolvedProblem.exists({ userId, titleSlug: r.titleSlug })) continue;
    try {
      const info = await infoFor(r.titleSlug);
      await SolvedProblem.create({
        userId,
        titleSlug: r.titleSlug,
        title: info.title || r.title,
        difficulty: info.difficulty,
        topics: info.topics || [],
        solvedAt: r.solvedAt,
        source: await classify(r.titleSlug, r.solvedAt),
      });
      added++;
    } catch (err) {
      if (err.code !== 11000) console.error(`[tracker] ${r.titleSlug}: ${err.message}`);
    }
  }
  return added;
}
