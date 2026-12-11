import { Contest } from "../models/Contest.js";
import { fetchContestParticipants, fetchContestQuestions, fetchProblemInfo } from "./platforms/leetcode.js";

const DURATION_MINS = 90;

// Only weekly and biweekly contests are part of the app
export const isTeamContestTitle = (title) => /^(Bi)?weekly Contest \d+/i.test(title || "");

// "Weekly Contest 470" -> "weekly-contest-470" (same as the LeetCode URL)
export const slugFromTitle = (title) => title.trim().toLowerCase().replace(/\s+/g, "-");

// Past contests are created from the members' contest history
export async function ensureContestFromHistory(h) {
  const slug = slugFromTitle(h.title);
  return Contest.findOneAndUpdate(
    { platform: "leetcode", externalId: slug },
    { $setOnInsert: { name: h.title, startTime: h.startTime, durationMins: DURATION_MINS, url: `https://leetcode.com/contest/${slug}` } },
    { upsert: true, new: true }
  );
}

const DIFF_CASE = { easy: "Easy", medium: "Medium", hard: "Hard" };

// Fills the 4 question titles and the participant count (best effort, never throws)
export async function enrichContest(contest) {
  try {
    const started = contest.startTime.getTime() <= Date.now();
    const ended = contest.startTime.getTime() + (contest.durationMins || DURATION_MINS) * 60000 <= Date.now();

    if (started && !contest.questions?.length) {
      const list = await fetchContestQuestions(contest.externalId);
      if (list.length) {
        const questions = [];
        for (const q of list) {
          let diff = "Medium";
          try {
            diff = (await fetchProblemInfo(q.titleSlug)).difficulty || diff;
          } catch {
            // keep the default
          }
          questions.push({ title: q.title, diff });
        }
        contest.questions = questions;
      }
    }
    if (ended && contest.totalParticipants == null) {
      contest.totalParticipants = await fetchContestParticipants(contest.externalId);
    }
    await contest.save();
  } catch (err) {
    console.error(`[contest-info] ${contest.name}: ${err.message}`);
  }
}

// Runs from the cron job: the latest contests that still miss details
export async function enrichRecentContests() {
  const since = new Date(Date.now() - 60 * 86400000);
  const list = await Contest.find({ platform: "leetcode", startTime: { $gte: since, $lte: new Date() }, $or: [{ questions: { $size: 0 } }, { totalParticipants: null }] })
    .sort({ startTime: -1 })
    .limit(6);
  for (const c of list) await enrichContest(c);
}

export { DIFF_CASE };
