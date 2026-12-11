import { DONE_STATUSES } from "../config/constants.js";
import { PotdEntry } from "../models/Potd.js";
import { addDays, potdDateKey } from "../utils/ist.js";
import { leaveMapForTeam } from "./leave.js";
import { computeStreak } from "./streak.math.js";

export { computeStreak };

// Map(userIdString -> streak)
export async function potdStreaks(teamId, userIds, asOfKey = potdDateKey()) {
  const from = addDays(asOfKey, -400);
  const [entries, leave] = await Promise.all([
    PotdEntry.find({ teamId, userId: { $in: userIds }, status: { $in: DONE_STATUSES }, date: { $gte: from, $lte: asOfKey } })
      .select("userId date")
      .lean(),
    leaveMapForTeam(teamId, from, asOfKey),
  ]);

  const solvedBy = new Map();
  for (const e of entries) {
    const k = String(e.userId);
    if (!solvedBy.has(k)) solvedBy.set(k, new Set());
    solvedBy.get(k).add(e.date);
  }

  const out = new Map();
  for (const id of userIds) {
    out.set(String(id), computeStreak(solvedBy.get(String(id)) || new Set(), leave.forUser(id), asOfKey));
  }
  return out;
}
