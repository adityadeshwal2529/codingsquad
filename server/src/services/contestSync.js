import { Contest } from "../models/Contest.js";
import { fetchLeetCodeContests } from "./platforms/leetcode.js";

// Pulls upcoming contests from every platform into one calendar. A failing platform never blocks the others.
export async function syncContests() {
  // The app shows only LeetCode weekly and biweekly contests
  const sources = { leetcode: fetchLeetCodeContests };
  for (const [name, fn] of Object.entries(sources)) {
    try {
      for (const c of await fn()) {
        await Contest.updateOne(
          { platform: c.platform, externalId: c.externalId },
          { $set: { name: c.name, startTime: c.startTime, durationMins: c.durationMins, url: c.url } },
          { upsert: true }
        );
      }
    } catch (err) {
      console.error(`[contests] ${name} sync failed: ${err.message}`);
    }
  }
}

export async function ensureContests() {
  const upcoming = await Contest.countDocuments({ startTime: { $gte: new Date() } });
  if (upcoming === 0) await syncContests();
}
