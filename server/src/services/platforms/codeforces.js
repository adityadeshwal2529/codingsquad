import { fetchJson, withRetry } from "../../utils/http.js";
import { createThrottle } from "../../utils/throttle.js";
import { dateKey } from "../../utils/ist.js";

// Official API; it allows about 1 request per 2 seconds
const throttle = createThrottle(2100);

function api(method, params = {}) {
  const qs = new URLSearchParams(params).toString();
  return throttle(() =>
    withRetry(async () => {
      const data = await fetchJson(`https://codeforces.com/api/${method}?${qs}`);
      if (data.status !== "OK") {
        const err = new Error(data.comment || "Codeforces API error");
        if (/not found|handles/i.test(err.message)) err.noRetry = true;
        throw err;
      }
      return data.result;
    })
  );
}

const bucket = (rating) => (rating === undefined ? "medium" : rating <= 1200 ? "easy" : rating <= 1800 ? "medium" : "hard");

export async function fetchCodeforcesProfile(handle) {
  const [info] = await api("user.info", { handles: handle });
  let ratingHistory = [];
  try {
    ratingHistory = await api("user.rating", { handle });
  } catch {
    // unrated users are fine
  }
  const submissions = await api("user.status", { handle, from: 1, count: 10000 });

  const seen = new Set();
  const solved = { total: 0, easy: 0, medium: 0, hard: 0 };
  const topicCounts = {};
  const calendar = {};

  for (const s of submissions) {
    const day = dateKey(new Date(s.creationTimeSeconds * 1000));
    calendar[day] = (calendar[day] || 0) + 1;
    if (s.verdict !== "OK") continue;
    const key = `${s.problem.contestId}-${s.problem.index}`;
    if (seen.has(key)) continue;
    seen.add(key);
    solved.total++;
    solved[bucket(s.problem.rating)]++;
    for (const tag of s.problem.tags || []) {
      const slug = tag.toLowerCase().replace(/\s+/g, "-");
      topicCounts[slug] = (topicCounts[slug] || 0) + 1;
    }
  }

  const contestHistory = ratingHistory.map((r) => ({
    externalId: String(r.contestId),
    title: r.contestName,
    startTime: new Date(r.ratingUpdateTimeSeconds * 1000),
    rank: r.rank,
    rating: r.newRating,
    ratingChange: r.newRating - r.oldRating,
  }));

  return { solved, rating: info.rating ?? null, topicCounts, calendar, contestHistory, extra: { maxRating: info.maxRating ?? null } };
}

export async function fetchCodeforcesContests() {
  const list = await api("contest.list", { gym: "false" });
  return list
    .filter((c) => c.phase === "BEFORE")
    .map((c) => ({
      platform: "codeforces",
      externalId: String(c.id),
      name: c.name,
      startTime: new Date(c.startTimeSeconds * 1000),
      durationMins: Math.round(c.durationSeconds / 60),
      url: `https://codeforces.com/contests/${c.id}`,
    }));
}
