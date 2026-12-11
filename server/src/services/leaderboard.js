import { DONE_STATUSES } from "../config/constants.js";
import { getTeamMembers } from "./membership.js";
import { leaveMapForTeam } from "./leave.js";
import { potdStreaks } from "./streaks.js";
import { computePoints, computeScore, rankMembers, pickBestAndWorst } from "./scoring.js";
import { PlatformSnapshot } from "../models/Platform.js";
import { PotdEntry } from "../models/Potd.js";
import { Contest, ContestResult } from "../models/Contest.js";
import { addDays, dateKey, fromDateKey, weekDays } from "../utils/ist.js";

const zero = () => ({ easy: 0, medium: 0, hard: 0, potdDays: 0, contests: 0, activeDays: 7 });

/**
 * Raw weekly numbers per member: problems solved this week (snapshot difference),
 * POTD days, contests, active days (7 minus leave days).
 * Returns { byUser: Map(userIdString -> stats), teamLeaveDays }
 */
export async function weekStats(teamId, weekKey, userIds) {
  const days = weekDays(weekKey);
  const endKey = days[6];
  const baseKey = addDays(weekKey, -1);
  const startInstant = fromDateKey(weekKey);
  const endInstant = fromDateKey(addDays(weekKey, 7));

  const [snaps, potd, contests, leave] = await Promise.all([
    PlatformSnapshot.find({
      userId: { $in: userIds },
      platform: { $in: ["leetcode", "codeforces"] },
      date: { $gte: addDays(weekKey, -35), $lte: endKey },
    })
      .select("userId platform date solved")
      .sort({ date: 1 })
      .lean(),
    PotdEntry.find({ teamId, userId: { $in: userIds }, status: { $in: DONE_STATUSES }, date: { $gte: weekKey, $lte: endKey } })
      .select("userId")
      .lean(),
    Contest.find({ startTime: { $gte: startInstant, $lt: endInstant } }).select("_id").lean(),
    leaveMapForTeam(teamId, weekKey, endKey),
  ]);

  const results = contests.length
    ? await ContestResult.find({ contestId: { $in: contests.map((c) => c._id) }, userId: { $in: userIds } })
        .select("userId")
        .lean()
    : [];

  const byUser = new Map(userIds.map((id) => [String(id), zero()]));

  // Problems solved this week = latest snapshot minus the snapshot just before the week
  const grouped = new Map();
  for (const s of snaps) {
    const k = `${s.userId}|${s.platform}`;
    if (!grouped.has(k)) grouped.set(k, []);
    grouped.get(k).push(s);
  }
  for (const [k, list] of grouped) {
    const stats = byUser.get(k.split("|")[0]);
    if (!stats) continue;
    const end = list[list.length - 1];
    const before = list.filter((s) => s.date <= baseKey);
    const base = before.length ? before[before.length - 1] : list[0];
    for (const level of ["easy", "medium", "hard"]) {
      stats[level] += Math.max(0, (end.solved?.[level] || 0) - (base.solved?.[level] || 0));
    }
  }

  for (const e of potd) byUser.get(String(e.userId)).potdDays++;
  for (const r of results) byUser.get(String(r.userId)).contests++;

  for (const id of userIds) {
    const set = leave.forUser(id);
    byUser.get(String(id)).activeDays = 7 - days.filter((d) => set.has(d)).length;
  }

  return { byUser, teamLeaveDays: days.filter((d) => leave.teamDays.has(d)).length };
}

// Full ranked leaderboard for one week (live computation)
export async function computeWeekLeaderboard(teamId, weekKey) {
  const members = await getTeamMembers(teamId);
  const ids = members.map((m) => m.userId);
  const { byUser, teamLeaveDays } = await weekStats(teamId, weekKey, ids);

  // A fully team-leave week has no leaderboard and no penalty
  if (teamLeaveDays >= 7) return { weekStart: weekKey, teamLeave: true, rows: [], best: null, worst: null };

  const lastDay = weekDays(weekKey)[6];
  const today = dateKey();
  const streaks = await potdStreaks(teamId, ids, lastDay < today ? lastDay : today);

  const rows = members.map((m) => {
    const s = byUser.get(String(m.userId));
    const points = computePoints(s);
    return {
      userId: m.userId,
      name: m.user.name,
      photoUrl: m.user.photoUrl || "",
      ...s,
      points,
      score: computeScore(points, s.activeDays),
      streak: streaks.get(String(m.userId)) || 0,
    };
  });

  const ranked = rankMembers(rows);
  const { best, worst } = pickBestAndWorst(ranked);
  return { weekStart: weekKey, teamLeave: false, rows: ranked, best, worst };
}
