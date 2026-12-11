import { PLATFORMS } from "../config/constants.js";
import { Profile } from "../models/Profile.js";
import { PlatformData } from "../models/Platform.js";
import { PotdProblem, PotdEntry } from "../models/Potd.js";
import { getTeamMembers } from "./membership.js";
import { leaveMapForTeam } from "./leave.js";
import { potdStreaks } from "./streaks.js";
import { dateKey, potdDateKey } from "../utils/ist.js";

const DEFAULT_PRIVACY = { showSolvedStats: true, showRating: true, showStreak: true, showActivity: true, showTopics: true };

export const privacyOf = (profile) => ({ ...DEFAULT_PRIVACY, ...(profile?.privacy || {}) });

export const linksOf = (p) => ({
  leetcode: p?.leetcode ? `https://leetcode.com/u/${p.leetcode}` : "",
  codeforces: p?.codeforces ? `https://codeforces.com/profile/${p.codeforces}` : "",
  codechef: p?.codechef ? `https://www.codechef.com/users/${p.codechef}` : "",
  github: p?.github ? `https://github.com/${p.github}` : "",
  linkedin: p?.linkedinUrl || "",
});

// One card per member. Respects each member's privacy settings (members always see their own data).
export async function buildMemberCards(teamId, viewerId) {
  const members = await getTeamMembers(teamId);
  const ids = members.map((m) => m.userId);
  const today = dateKey();
  const pk = potdDateKey();

  const [profiles, datas, potd, leave, streaks] = await Promise.all([
    Profile.find({ userId: { $in: ids } }).lean(),
    PlatformData.find({ userId: { $in: ids } }).select("-calendar -contestHistory").lean(),
    PotdProblem.findOne({ date: pk }).lean(),
    leaveMapForTeam(teamId, today, today),
    potdStreaks(teamId, ids, pk),
  ]);
  const entries = potd ? await PotdEntry.find({ potdId: potd._id, teamId }).select("userId solved").lean() : [];

  const profMap = new Map(profiles.map((p) => [String(p.userId), p]));
  const entryMap = new Map(entries.map((e) => [String(e.userId), e]));
  const dataMap = new Map();
  for (const d of datas) {
    const k = String(d.userId);
    if (!dataMap.has(k)) dataMap.set(k, {});
    dataMap.get(k)[d.platform] = d;
  }

  return members.map((m) => {
    const uid = String(m.userId);
    const p = profMap.get(uid);
    const priv = privacyOf(p);
    const self = uid === String(viewerId);
    const show = (flag) => self || priv[flag];
    const plats = dataMap.get(uid) || {};
    const lc = plats.leetcode?.latest;

    const platforms = {};
    for (const pl of PLATFORMS) {
      platforms[pl] = {
        username: p?.[pl] || "",
        status: plats[pl]?.status || (p?.[pl] ? "pending" : "missing"),
        lastUpdated: plats[pl]?.lastUpdated || null,
        error: plats[pl]?.lastError || "",
      };
    }

    let incompleteReason = "";
    if (!p?.leetcode) incompleteReason = "LeetCode username is missing";
    else if (platforms.leetcode.status === "error" && !lc) incompleteReason = platforms.leetcode.error || "LeetCode username could not be found";

    return {
      userId: m.userId,
      name: m.user.name,
      photoUrl: m.user.photoUrl || "",
      role: m.role,
      year: p?.year || "",
      branch: p?.branch || "",
      onLeave: leave.forUser(m.userId).has(today),
      links: linksOf(p),
      platforms,
      profileIncomplete: Boolean(incompleteReason),
      incompleteReason,
      solved: show("showSolvedStats") ? lc?.solved || null : null,
      ratings: show("showRating")
        ? {
            leetcode: lc?.rating ?? null,
            codeforces: plats.codeforces?.latest?.rating ?? null,
            codechef: plats.codechef?.latest?.rating ?? null,
          }
        : null,
      streak: show("showStreak") ? streaks.get(uid) || 0 : null,
      potdDone: entryMap.get(uid)?.solved === true,
      potdAnswered: entryMap.has(uid),
      hidden: {
        solved: !show("showSolvedStats"),
        rating: !show("showRating"),
        streak: !show("showStreak"),
        activity: !show("showActivity"),
        topics: !show("showTopics"),
      },
    };
  });
}
