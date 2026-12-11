// REAL team API: POST /api/teams, POST /api/teams/join, GET /api/teams/me
import { apiFetch } from "./http.js";

// Same alphabet as the backend (no 0/O, 1/I)
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const CODE_LENGTH = 8;
const CODE_RE = new RegExp(`^[${ALPHABET}]{${CODE_LENGTH}}$`);

export const isValidCodeFormat = (code) => CODE_RE.test(code);

// The team of the logged-in user, or null
export async function getMyTeam() {
  try {
    const data = await apiFetch("/api/teams/me");
    return data.team ?? null;
  } catch (err) {
    if (err.status === 401) return null;
    throw err;
  }
}

// Navbar uses this name
export const getTeam = getMyTeam;

export async function createTeam({ name }) {
  const data = await apiFetch("/api/teams", { method: "POST", body: { name: name.trim() } });
  return data.team;
}

// The TeamSetup page reads these error messages
const JOIN_ERRORS = {
  NOT_FOUND: "invalid_code",
  TEAM_FULL: "team_full",
  ALREADY_MEMBER: "already_member",
};

export async function joinTeam(code) {
  try {
    const data = await apiFetch("/api/teams/join", { method: "POST", body: { code: code.trim().toUpperCase() } });
    return data.team;
  } catch (err) {
    throw new Error(JOIN_ERRORS[err.code] || (err.status === 429 ? "rate_limited" : "join_failed"));
  }
}
