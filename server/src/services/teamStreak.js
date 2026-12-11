import { DONE_STATUSES } from "../config/constants.js";
import { PotdEntry } from "../models/Potd.js";
import { addDays, potdDateKey } from "../utils/ist.js";

// Needed solvers per day: strict = everyone, soft = at least half (rounded up)
export const neededSolvers = (rule, activeCount) => (rule === "strict" ? activeCount : Math.ceil(activeCount / 2));

/**
 * Team POTD streak: consecutive days on which enough members solved the POTD.
 * Today does not break the streak while the day is still running.
 */
export async function teamStreak(team, memberCount) {
  const rule = team.settings?.streakRule || "soft";
  const needed = neededSolvers(rule, memberCount);
  const today = potdDateKey();

  const rows = await PotdEntry.aggregate([
    { $match: { teamId: team._id, status: { $in: DONE_STATUSES }, date: { $gte: addDays(today, -200), $lte: today } } },
    { $group: { _id: "$date", n: { $sum: 1 } } },
  ]);
  const solvedOn = new Map(rows.map((r) => [r._id, r.n]));

  let d = today;
  if ((solvedOn.get(d) || 0) < needed) d = addDays(d, -1);
  let days = 0;
  while ((solvedOn.get(d) || 0) >= needed && days < 400 && needed > 0) {
    days++;
    d = addDays(d, -1);
  }
  return { days, rule, needed };
}
