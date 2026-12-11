// REAL contests API (LeetCode weekly and biweekly contests)
import { apiFetch } from "./http.js";

// Everything the Contests page needs: members, contests, results, post-mortems, my RSVPs and drafts
export const fetchContestsData = () => apiFetch("/api/contests/data");

export async function toggleRsvp(contestId, going) {
  await apiFetch(`/api/contests/${contestId}/rsvp`, { method: "POST", body: { going: Boolean(going) } });
}

// Drafts are private to the user
export async function saveDraft(contestId, draft) {
  await apiFetch(`/api/contests/${contestId}/draft`, { method: "PUT", body: draft });
}

export const postPostMortem = (contestId, data) => apiFetch(`/api/contests/${contestId}/post-mortem`, { method: "POST", body: data });
