// REAL POTD API (LeetCode problem of the day)
import { apiFetch } from "./http.js";

export { CURRENT_USER_ID } from "./_me.js";

export const STATUS = {
  SOLVED: "solved",
  SOLVED_HINT: "solved_hint",
  SAW_SOLUTION: "saw_solution",
  NOT_SOLVED: "not_solved",
};

// Statuses that count as "done" for streaks and solved counts
export const DONE_STATUSES = [STATUS.SOLVED, STATUS.SOLVED_HINT];

// Statuses that automatically land the problem in the revision list
export const REVISION_STATUSES = [STATUS.NOT_SOLVED, STATUS.SAW_SOLUTION];

export const getTodayPotd = () => apiFetch("/api/potd/today");

// Team feed. The server only sends other members' approach and code after you have submitted.
export const getPotdFeed = (potdId) => apiFetch(`/api/potd/${encodeURIComponent(potdId)}/feed`);

export async function submitPotdEntry(potdId, payload) {
  if (!Object.values(STATUS).includes(payload?.status)) throw new Error("Please choose whether you solved it.");
  return apiFetch(`/api/potd/${encodeURIComponent(potdId)}/entry`, { method: "POST", body: payload });
}

export const addToRevision = (potd) => apiFetch(`/api/potd/${encodeURIComponent(potd.id)}/revision`, { method: "POST", body: {} });

export const getStreakInfo = () => apiFetch("/api/potd/streak");

export const getPreviousPotds = () => apiFetch("/api/potd/previous");

// Creates a doubt for the team
export const requestHint = (potd) => apiFetch(`/api/potd/${encodeURIComponent(potd.id)}/hint`, { method: "POST", body: {} });
