// REAL profile API: GET and PATCH /api/profile
import { apiFetch } from "./http.js";

// null = this user has not finished the profile setup yet
export async function getProfile() {
  try {
    const data = await apiFetch("/api/profile");
    return data.profile ?? null;
  } catch (err) {
    if (err.status === 401) return null;
    throw err;
  }
}

export async function saveProfile(values) {
  const data = await apiFetch("/api/profile", { method: "PATCH", body: values });
  return data.profile;
}
