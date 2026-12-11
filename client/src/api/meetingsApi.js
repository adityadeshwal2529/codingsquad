// REAL meetings API
import { apiFetch } from "./http.js";

export const MEETING_TYPES = {
  contest: "Contest discussion",
  mock: "Mock interview",
  other: "Other",
};

export const getTeamMembers = () => apiFetch("/api/meetings/members");

// { upcoming, past }
export const getMeetings = () => apiFetch("/api/meetings");

// Numbers for the "This month" summary
export const getMonthlySummary = () => apiFetch("/api/meetings/summary");

export async function scheduleMeeting(payload) {
  try {
    return await apiFetch("/api/meetings", { method: "POST", body: payload });
  } catch (err) {
    // First meeting: send the user to Google to allow Calendar access
    const authUrl = err.errors?.authUrl;
    if (authUrl && (err.code === "CALENDAR_NOT_CONNECTED" || err.errors?.code === "CALENDAR_NOT_CONNECTED")) {
      window.location.assign(authUrl);
      return new Promise(() => {}); // the page is being left
    }
    throw err;
  }
}

export const saveMeetingNotes = (meetingId, notes) => apiFetch(`/api/meetings/${meetingId}/notes`, { method: "PUT", body: notes });
