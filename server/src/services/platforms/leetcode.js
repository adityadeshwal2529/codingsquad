import { fetchJson, withRetry } from "../../utils/http.js";
import { createThrottle } from "../../utils/throttle.js";
import { dateKey } from "../../utils/ist.js";

// Unofficial GraphQL endpoint. Everything goes through this file so it can be swapped later.
const ENDPOINT = "https://leetcode.com/graphql";
const throttle = createThrottle(1200);

function gql(query, variables = {}) {
  return throttle(() =>
    withRetry(async () => {
      const data = await fetchJson(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Referer: "https://leetcode.com",
          "User-Agent": "Mozilla/5.0 (compatible; CodingSquad/1.0)",
        },
        body: JSON.stringify({ query, variables }),
      });
      if (!data?.data) throw new Error(data?.errors?.[0]?.message || "LeetCode returned no data");
      return data.data;
    })
  );
}

const PROFILE_QUERY = `
query userProfile($username: String!) {
  matchedUser(username: $username) {
    submitStats: submitStatsGlobal { acSubmissionNum { difficulty count } }
    submissionCalendar
    tagProblemCounts {
      advanced { tagSlug problemsSolved }
      intermediate { tagSlug problemsSolved }
      fundamental { tagSlug problemsSolved }
    }
  }
  userContestRanking(username: $username) { attendedContestsCount rating globalRanking }
  userContestRankingHistory(username: $username) {
    attended ranking rating problemsSolved totalProblems finishTimeInSeconds
    contest { title startTime }
  }
}`;

export async function fetchLeetCodeProfile(username) {
  const data = await gql(PROFILE_QUERY, { username });
  const u = data.matchedUser;
  if (!u) {
    const err = new Error("LeetCode username not found");
    err.noRetry = true;
    throw err;
  }

  const count = (d) => u.submitStats?.acSubmissionNum?.find((x) => x.difficulty === d)?.count ?? 0;
  const solved = { total: count("All"), easy: count("Easy"), medium: count("Medium"), hard: count("Hard") };

  const topicCounts = {};
  const tags = u.tagProblemCounts || {};
  for (const level of ["advanced", "intermediate", "fundamental"]) {
    for (const t of tags[level] || []) topicCounts[t.tagSlug] = (topicCounts[t.tagSlug] || 0) + t.problemsSolved;
  }

  const calendar = {};
  try {
    const raw = JSON.parse(u.submissionCalendar || "{}");
    for (const [ts, n] of Object.entries(raw)) {
      const k = dateKey(new Date(Number(ts) * 1000));
      calendar[k] = (calendar[k] || 0) + Number(n);
    }
  } catch {
    // calendar is a nice-to-have
  }

  // Rating change = difference to the previous contest (the first contest starts from 1500)
  let prevRating = 1500;
  const contestHistory = (data.userContestRankingHistory || [])
    .filter((h) => h.attended)
    .map((h) => {
      const rating = Math.round(h.rating);
      const item = {
        title: h.contest.title,
        startTime: new Date(h.contest.startTime * 1000),
        rank: h.ranking,
        rating,
        ratingChange: rating - prevRating,
        problemsSolved: h.problemsSolved,
        totalProblems: h.totalProblems,
        finishMins: h.finishTimeInSeconds ? Math.round(h.finishTimeInSeconds / 60) : null,
      };
      prevRating = rating;
      return item;
    });

  const rating = data.userContestRanking?.rating ? Math.round(data.userContestRanking.rating) : null;

  return { solved, rating, topicCounts, calendar, contestHistory, extra: { globalRanking: data.userContestRanking?.globalRanking ?? null } };
}

export async function fetchLeetCodeContests() {
  const data = await gql(`query { upcomingContests { title titleSlug startTime duration } }`);
  return (data.upcomingContests || []).map((c) => ({
    platform: "leetcode",
    externalId: c.titleSlug,
    name: c.title,
    startTime: new Date(c.startTime * 1000),
    durationMins: Math.round(c.duration / 60),
    url: `https://leetcode.com/contest/${c.titleSlug}`,
  }));
}

export async function fetchDailyProblem() {
  const data = await gql(`query questionOfToday {
    activeDailyCodingChallengeQuestion {
      date link
      question { title titleSlug difficulty questionFrontendId topicTags { name } }
    }
  }`);
  const d = data.activeDailyCodingChallengeQuestion;
  if (!d) throw new Error("No daily problem returned");
  return {
    date: d.date,
    title: d.question.title,
    titleSlug: d.question.titleSlug,
    frontendId: d.question.questionFrontendId,
    difficulty: d.question.difficulty,
    link: `https://leetcode.com${d.link}`,
    topicTags: (d.question.topicTags || []).map((t) => t.name),
  };
}

// ---------- Extra calls used by the solved-problem tracker, POTD history and contest details ----------

const SITE_HEADERS = { Referer: "https://leetcode.com", "User-Agent": "Mozilla/5.0 (compatible; CodingSquad/1.0)" };

const site = (path) => throttle(() => withRetry(() => fetchJson(`https://leetcode.com${path}`, { headers: SITE_HEADERS })));

// Last accepted submissions of a user (LeetCode returns at most about 20)
export async function fetchRecentAccepted(username, limit = 20) {
  const data = await gql(
    `query recentAc($username: String!, $limit: Int) { recentAcSubmissionList(username: $username, limit: $limit) { title titleSlug timestamp } }`,
    { username, limit }
  );
  return (data.recentAcSubmissionList || []).map((s) => ({ title: s.title, titleSlug: s.titleSlug, solvedAt: new Date(Number(s.timestamp) * 1000) }));
}

export async function fetchProblemInfo(titleSlug) {
  const data = await gql(`query q($titleSlug: String!) { question(titleSlug: $titleSlug) { title difficulty topicTags { name } } }`, { titleSlug });
  const q = data.question;
  if (!q) throw new Error(`Problem not found: ${titleSlug}`);
  return { title: q.title, difficulty: q.difficulty, tags: (q.topicTags || []).map((t) => t.name) };
}

// Daily problems of one month (used to fill the "previous POTDs" list)
export async function fetchDailyHistory(year, month) {
  const data = await gql(
    `query daily($year: Int!, $month: Int!) { dailyCodingChallengeV2(year: $year, month: $month) { challenges { date link question { title titleSlug difficulty questionFrontendId topicTags { name } } } } }`,
    { year, month }
  );
  return (data.dailyCodingChallengeV2?.challenges || []).map((d) => ({
    date: d.date,
    title: d.question.title,
    titleSlug: d.question.titleSlug,
    frontendId: d.question.questionFrontendId,
    difficulty: d.question.difficulty,
    link: `https://leetcode.com${d.link}`,
    topicTags: (d.question.topicTags || []).map((t) => t.name),
  }));
}

// Contest page data: the 4 question titles (available once the contest has started)
export async function fetchContestQuestions(slug) {
  const data = await site(`/contest/api/info/${slug}/`);
  return (data.questions || []).map((q) => ({ title: q.title, titleSlug: q.title_slug }));
}

// Number of participants (available after the contest)
export async function fetchContestParticipants(slug) {
  const data = await site(`/contest/api/ranking/${slug}/?pagination=1&region=global`);
  return Number(data.user_num) || null;
}
