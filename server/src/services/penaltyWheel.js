import { randomInt } from "node:crypto";
import { Penalty, PenaltyHistory } from "../models/Weekly.js";
import { TeamMember } from "../models/Team.js";
import { memberIds } from "./membership.js";
import { notify } from "./notify.js";
import { logActivity } from "./activity.js";

// The wheel is active only if the team enabled it, EVERY member accepted, and there is at least one penalty
export async function wheelState(team) {
  const ids = (await TeamMember.find({ teamId: team._id }).select("userId").lean()).map((m) => String(m.userId));
  const consented = new Set((team.penaltyConsents || []).map(String));
  const accepted = ids.filter((id) => consented.has(id)).length;
  const penaltiesCount = await Penalty.countDocuments({ teamId: team._id });
  return {
    enabled: team.penaltyWheelEnabled,
    active: team.penaltyWheelEnabled && ids.length > 0 && accepted === ids.length && penaltiesCount > 0,
    accepted,
    needed: ids.length,
    penaltiesCount,
  };
}

// The SERVER picks and saves the result. The frontend only plays the animation, so a refresh can never re-spin.
export async function spinPenalty(team, weekKey, worstRow) {
  if (!worstRow) return null;

  const existing = await PenaltyHistory.findOne({ teamId: team._id, weekStart: weekKey });
  if (existing) return existing;

  const state = await wheelState(team);
  if (!state.active) return null;

  const list = await Penalty.find({ teamId: team._id });
  const pick = list[randomInt(list.length)];

  let doc;
  try {
    doc = await PenaltyHistory.create({
      teamId: team._id,
      userId: worstRow.userId,
      weekStart: weekKey,
      penaltyId: pick._id,
      text: pick.text,
    });
  } catch (err) {
    if (err.code === 11000) return PenaltyHistory.findOne({ teamId: team._id, weekStart: weekKey });
    throw err;
  }

  await logActivity(team._id, worstRow.userId, "penalty", `spun the Penalty Wheel: ${pick.text}`, { weekStart: weekKey });
  await notify(await memberIds(team._id), {
    type: "penalty",
    title: "Penalty Wheel result",
    body: `${worstRow.name} got: ${pick.text}. Wooden Spoon this week!`,
    link: "/leaderboard",
    emailKey: "penaltyResult",
  });
  return doc;
}
