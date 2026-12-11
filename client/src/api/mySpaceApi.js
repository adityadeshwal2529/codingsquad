// REAL My Space API: revision list, personal notes and team meeting notes
import { apiFetch } from "./http.js";

// ----- Revision list -----
export const fetchRevisionItems = () => apiFetch("/api/revision");

export const markRevisionRevised = (id, stillStuck) => apiFetch(`/api/revision/${id}`, { method: "PATCH", body: { stillStuck: Boolean(stillStuck) } });

export const addRevisionItem = (data) =>
  apiFetch("/api/revision", { method: "POST", body: { title: data.title, url: data.url || "", difficulty: data.difficulty, topic: data.topic || "" } });

// ----- Personal notes -----
export const fetchNotes = () => apiFetch("/api/notes");

export const saveNote = (data) => apiFetch("/api/notes", { method: "POST", body: { id: data.id, title: data.title, topic: data.topic || "", body: data.body || "" } });

export async function removeNote(id) {
  await apiFetch(`/api/notes/${id}`, { method: "DELETE" });
  return id;
}

export const togglePinNote = (id) => apiFetch(`/api/notes/${id}/pin`, { method: "POST", body: {} });

// ----- Team meeting notes -----
export const fetchMeetingNotes = () => apiFetch("/api/my-space/meeting-notes");

export async function toggleActionItem(meetingId, itemId) {
  await apiFetch(`/api/my-space/meeting-notes/${meetingId}/items/${itemId}/toggle`, { method: "POST", body: {} });
  return true;
}
