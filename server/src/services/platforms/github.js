import { env } from "../../config/env.js";
import { fetchJson, withRetry } from "../../utils/http.js";
import { createThrottle } from "../../utils/throttle.js";
import { dateKey } from "../../utils/ist.js";

const throttle = createThrottle(500);

const headers = () => ({
  "User-Agent": "coding-squad",
  Accept: "application/vnd.github+json",
  ...(env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}),
});

const rest = (path) => throttle(() => withRetry(() => fetchJson(`https://api.github.com${path}`, { headers: headers() })));

export async function fetchGithubProfile(username) {
  let user;
  try {
    user = await rest(`/users/${encodeURIComponent(username)}`);
  } catch (err) {
    if (err.status === 404) throw new Error("GitHub username not found");
    throw err;
  }

  const calendar = {};
  let totalContributions = null;

  if (env.GITHUB_TOKEN) {
    // Real contribution graph (needs a token)
    const query = `query($login:String!){ user(login:$login){ contributionsCollection{ contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } } } }`;
    const data = await throttle(() =>
      withRetry(() =>
        fetchJson("https://api.github.com/graphql", {
          method: "POST",
          headers: { ...headers(), "Content-Type": "application/json" },
          body: JSON.stringify({ query, variables: { login: username } }),
        })
      )
    );
    const cal = data?.data?.user?.contributionsCollection?.contributionCalendar;
    if (cal) {
      totalContributions = cal.totalContributions;
      for (const w of cal.weeks) for (const d of w.contributionDays) if (d.contributionCount) calendar[d.date] = d.contributionCount;
    }
  } else {
    // Fallback: recent public events only (about the last 90 days)
    const events = await rest(`/users/${encodeURIComponent(username)}/events/public?per_page=100`);
    for (const e of events) {
      const k = dateKey(new Date(e.created_at));
      calendar[k] = (calendar[k] || 0) + 1;
    }
  }

  return {
    solved: null,
    rating: null,
    topicCounts: {},
    calendar,
    contestHistory: [],
    extra: { repos: user.public_repos, followers: user.followers, totalContributions },
  };
}
