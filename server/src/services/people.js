import { Profile } from "../models/Profile.js";
import { PlatformData } from "../models/Platform.js";
import { PotdEntry } from "../models/Potd.js";
import { DONE_STATUSES } from "../config/constants.js";
import { getTeamMembers } from "./membership.js";
import { potdStreaks } from "./streaks.js";
import { potdDateKey } from "../utils/ist.js";

const DEFAULT_PRIVACY = { showRating: true, showSolved: true, showTopics: true, showHeatmap: true, showStreak: true };

export const firstName = (name = "") => name.split(" ")[0];

export function initials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

/**
 * Everyone in the team with the data the dashboard needs.
 * Returns [{ id, user, role, profile, privacy, isMe, leetcode (PlatformData) , syncError, potdStatus }]
 * `show(flag)` -> true when this member's data may be shown to the viewer.
 */
export async function loadPeople(teamId, viewerId, { withCalendar = false } = {}) {
  const members = await getTeamMembers(teamId);
  const ids = members.map((m) => m.userId);
  const dataSelect = withCalendar ? "" : "-calendar -contestHistory";

  const [profiles, datas, todays] = await Promise.all([
    Profile.find({ userId: { $in: ids } }).lean(),
    PlatformData.find({ userId: { $in: ids } }).select(dataSelect).lean(),
    PotdEntry.find({ teamId, date: potdDateKey() }).select("userId status").lean(),
  ]);

  const profileOf = new Map(profiles.map((p) => [String(p.userId), p]));
  const platforms = new Map();
  for (const d of datas) {
    const k = String(d.userId);
    if (!platforms.has(k)) platforms.set(k, {});
    platforms.get(k)[d.platform] = d;
  }
  const statusOf = new Map(todays.map((e) => [String(e.userId), e.status]));

  return members.map((m) => {
    const uid = String(m.userId);
    const profile = profileOf.get(uid) || null;
    const privacy = { ...DEFAULT_PRIVACY, ...(profile?.privacy || {}) };
    const isMe = uid === String(viewerId);
    const lc = platforms.get(uid)?.leetcode || null;

    let syncError = "";
    if (!profile?.leetcode) syncError = "LeetCode username is missing";
    else if (lc?.status === "error" && !lc.latest) syncError = lc.lastError || "LeetCode username not found";

    return {
      id: uid,
      userId: m.userId,
      user: m.user,
      role: m.role,
      profile,
      privacy,
      isMe,
      platforms: platforms.get(uid) || {},
      leetcode: lc,
      syncError,
      potdStatus: statusOf.get(uid) || null,
      show: (flag) => isMe || privacy[flag],
    };
  });
}

// Member object in the exact shape the frontend dashboard expects
export async function dashboardMembers(teamId, viewerId) {
  const people = await loadPeople(teamId, viewerId);
  const streaks = await potdStreaks(teamId, people.map((p) => p.userId));

  const members = people.map((p) => {
    const lc = p.leetcode?.latest;
    const solved = lc?.solved || { total: 0, easy: 0, medium: 0, hard: 0 };
    const hideAll = !p.show("showSolved") && !p.show("showRating") && !p.show("showStreak");
    const updated = p.leetcode?.lastUpdated ? Math.max(0, Math.floor((Date.now() - new Date(p.leetcode.lastUpdated).getTime()) / 3600000)) : undefined;

    const m = {
      id: p.id,
      name: p.user.name,
      photoUrl: p.user.photoUrl || "",
      year: p.profile?.year || "",
      branch: p.profile?.branch || "",
      leetcode: p.profile?.leetcode || "",
      codeforces: p.profile?.codeforces || "",
      codechef: p.profile?.codechef || "",
      github: p.profile?.github || "",
      linkedinUrl: p.profile?.linkedinUrl || "",
      potdDone: DONE_STATUSES.includes(p.potdStatus),
      onLeave: false,
    };
    if (updated !== undefined) m.updatedHoursAgo = updated;

    if (p.syncError) m.syncError = p.syncError;
    else if (hideAll) m.statsHidden = true;
    else {
      m.stats = {
        solved: p.show("showSolved") ? solved.total : null,
        easy: p.show("showSolved") ? solved.easy : null,
        medium: p.show("showSolved") ? solved.medium : null,
        hard: p.show("showSolved") ? solved.hard : null,
        rating: p.show("showRating") ? lc?.rating ?? null : null,
        streak: p.show("showStreak") ? streaks.get(p.id) || 0 : null,
      };
    }
    return m;
  });

  return { people, members };
}
