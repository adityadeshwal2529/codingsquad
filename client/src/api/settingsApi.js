// REAL settings API
import { apiFetch } from "./http.js";
import { logout as authLogout } from "./auth.js";

export const getSettings = () => apiFetch("/api/settings");

// section: "profile" | "notifications" | "privacy" | "team"
export const saveSection = (section, values) => apiFetch(`/api/settings/${section}`, { method: "PATCH", body: values });

export const refreshPlatform = (platform) => apiFetch(`/api/settings/platforms/${platform}/refresh`, { method: "POST", body: {} });

// Connecting opens Google's permission page (we leave this page); disconnecting is immediate
export async function setCalendarConnected(connected) {
  if (!connected) {
    await apiFetch("/api/settings/calendar", { method: "DELETE" });
    return false;
  }
  const { url } = await apiFetch("/api/meetings/google/connect?returnTo=settings");
  window.location.assign(url);
  return new Promise(() => {}); // the page is being left, nothing to resolve
}

export const regenerateInviteCode = () => apiFetch("/api/settings/team/regenerate-code", { method: "POST", body: {} });

export const removeMember = (userId) => apiFetch(`/api/settings/team/members/${userId}`, { method: "DELETE" });

export const leaveTeam = () => apiFetch("/api/settings/team/leave", { method: "POST", body: {} });

export const deleteTeam = () => apiFetch("/api/settings/team", { method: "DELETE" });

// Accounts use Google sign-in, so there is no password to change
export const changePassword = ({ current, next }) => apiFetch("/api/settings/change-password", { method: "POST", body: { current, next } });

export async function deleteAccount() {
  const result = await apiFetch("/api/settings/account", { method: "DELETE" });
  await authLogout().catch(() => {});
  return result;
}

export async function logout() {
  await authLogout();
  return { loggedOut: true };
}
