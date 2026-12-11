// REAL doubts API
import { apiFetch } from "./http.js";

export { CURRENT_USER_ID } from "./_me.js";

// Filled from the server by fetchDoubts() (today's POTD and the latest contests, for the "ask about" picker).
// They are changed in place, so the pages that imported them always see the real values.
export const POTD_TODAY = {
  name: "Today's POTD",
  url: "https://leetcode.com/problemset/",
  difficulty: "Medium",
  tags: [],
};

export const CONTESTS = [];

async function loadContext() {
  try {
    const ctx = await apiFetch("/api/doubts/context");
    if (ctx.potd) Object.assign(POTD_TODAY, ctx.potd);
    CONTESTS.splice(0, CONTESTS.length, ...ctx.contests);
  } catch {
    // the picker keeps its defaults
  }
}

export const fetchMembers = () => apiFetch("/api/doubts/members");

export async function fetchDoubts() {
  const [doubts] = await Promise.all([apiFetch("/api/doubts"), loadContext()]);
  return doubts;
}

export const createDoubt = ({ source, title, tags, difficulty, askedTo, problem }) =>
  apiFetch("/api/doubts", { method: "POST", body: { source, title, tags, difficulty, askedTo: askedTo || "all", problem: problem || null } });

export const updateDoubt = (id, { title, tags, difficulty, askedTo }) =>
  apiFetch(`/api/doubts/${id}`, { method: "PATCH", body: { title, tags, difficulty, askedTo: askedTo || "all" } });

export const deleteDoubt = (id) => apiFetch(`/api/doubts/${id}`, { method: "DELETE" });

export const addReply = (id, body) => apiFetch(`/api/doubts/${id}/replies`, { method: "POST", body: { body } });

// Accepting the same answer again undoes it
export const acceptReply = (id, replyId) => apiFetch(`/api/doubts/${id}/accept`, { method: "POST", body: { replyId } });
