// Remembers an invite code across login / signup so a logged-out user
// who opens /join/CODE can be joined automatically afterwards.

const KEY = "pendingInviteCode";

// Same alphabet the backend will use (no 0, O, 1, I, l)
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const INVITE_CODE_LENGTH = 8;

export function normalizeInviteCode(raw = "") {
  return String(raw).trim().toUpperCase();
}

export function isValidInviteCode(raw = "") {
  const code = normalizeInviteCode(raw);
  if (code.length !== INVITE_CODE_LENGTH) return false;
  return [...code].every((ch) => ALPHABET.includes(ch));
}

export function savePendingInvite(raw) {
  const code = normalizeInviteCode(raw);
  if (!isValidInviteCode(code)) return false;
  try {
    localStorage.setItem(KEY, code);
    return true;
  } catch {
    return false;
  }
}

export function getPendingInvite() {
  try {
    const code = localStorage.getItem(KEY);
    return code && isValidInviteCode(code) ? code : null;
  } catch {
    return null;
  }
}

export function clearPendingInvite() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore storage errors
  }
}