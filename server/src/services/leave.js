import { LeaveRequest, TeamLeave } from "../models/Leave.js";
import { rangeKeys } from "../utils/ist.js";

// All leave days (approved personal leave + team-wide leave) inside [fromKey, toKey]
export async function leaveMapForTeam(teamId, fromKey, toKey) {
  const [reqs, teamLeaves] = await Promise.all([
    LeaveRequest.find({ teamId, status: "approved", endDate: { $gte: fromKey }, startDate: { $lte: toKey } })
      .select("userId startDate endDate")
      .lean(),
    TeamLeave.find({ teamId, endDate: { $gte: fromKey }, startDate: { $lte: toKey } })
      .select("startDate endDate")
      .lean(),
  ]);

  const clip = (s, e) => rangeKeys(s < fromKey ? fromKey : s, e > toKey ? toKey : e);

  const teamDays = new Set();
  for (const t of teamLeaves) clip(t.startDate, t.endDate).forEach((d) => teamDays.add(d));

  const personal = new Map();
  for (const r of reqs) {
    const k = String(r.userId);
    if (!personal.has(k)) personal.set(k, new Set());
    clip(r.startDate, r.endDate).forEach((d) => personal.get(k).add(d));
  }

  return {
    teamDays,
    personal,
    // personal + team-wide leave days for one user
    forUser(userId) {
      const s = new Set(teamDays);
      for (const d of personal.get(String(userId)) || []) s.add(d);
      return s;
    },
  };
}
