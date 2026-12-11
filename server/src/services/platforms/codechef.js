import { fetchJson, fetchText, withRetry } from "../../utils/http.js";
import { createThrottle } from "../../utils/throttle.js";

// CodeChef has no public API. This scrapes the profile page and may break; failures are handled gracefully.
const throttle = createThrottle(1500);
const UA = { "User-Agent": "Mozilla/5.0 (compatible; CodingSquad/1.0)" };

export async function fetchCodeChefProfile(username) {
  let html;
  try {
    html = await throttle(() =>
      withRetry(() => fetchText(`https://www.codechef.com/users/${encodeURIComponent(username)}`, { headers: UA }))
    );
  } catch (err) {
    if (err.status === 404) throw new Error("CodeChef username not found");
    throw err;
  }

  const rating = html.match(/class="rating-number"[^>]*>\s*(\d+)/i)?.[1];
  const solved = html.match(/Total Problems Solved:\s*(\d+)/i)?.[1];
  if (!rating && !solved) throw new Error("Could not read the CodeChef profile");

  return {
    solved: solved ? { total: Number(solved), easy: 0, medium: 0, hard: 0 } : null,
    rating: rating ? Number(rating) : null,
    topicCounts: {},
    calendar: {},
    contestHistory: [],
    extra: {},
  };
}

export async function fetchCodeChefContests() {
  const data = await throttle(() =>
    withRetry(() =>
      fetchJson("https://www.codechef.com/api/list/contests/all?sort_by=START&sorting_order=asc&offset=0&mode=all", { headers: UA })
    )
  );
  return (data.future_contests || []).map((c) => ({
    platform: "codechef",
    externalId: c.contest_code,
    name: c.contest_name,
    startTime: new Date(c.contest_start_date_iso),
    durationMins: Number(c.contest_duration) || 0,
    url: `https://www.codechef.com/${c.contest_code}`,
  }));
}
