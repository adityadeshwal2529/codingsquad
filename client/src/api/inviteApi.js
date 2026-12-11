import { normalizeInviteCode } from "../utils/pendingInvite";

// Set to false once the backend POST /api/teams/join is ready.
const USE_MOCK = false;

export class InviteError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const MESSAGES = {
  NOT_FOUND: "This invite link is not valid or has been replaced by the admin.",
  ALREADY_MEMBER: "You are already a member of this team.",
  TEAM_FULL: "This team is full right now. Ask the admin to make space.",
  RATE_LIMITED: "Too many attempts. Please wait a minute and try again.",
  NETWORK: "Could not reach the server. Check your connection and try again.",
  UNKNOWN: "Something went wrong while joining. Please try again.",
};

// Mock codes for testing (all are valid-format codes):
// ZZZZZZZZ -> not found, 99999999 -> team full,
// 88888888 -> already member, 77777777 -> rate limited, anything else -> success
function mockJoin(code) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const fail = (c) => reject(new InviteError(c, MESSAGES[c]));
      if (code === "ZZZZZZZZ") return fail("NOT_FOUND");
      if (code === "99999999") return fail("TEAM_FULL");
      if (code === "88888888") return fail("ALREADY_MEMBER");
      if (code === "77777777") return fail("RATE_LIMITED");
      return resolve({ team: { id: "team_mock_1", name: "Night Owls" } });
    }, 800);
  });
}

async function realJoin(code) {
  let res;
  try {
    res = await fetch("/api/teams/join", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
  } catch {
    throw new InviteError("NETWORK", MESSAGES.NETWORK);
  }

  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;

  const byStatus = {
    404: "NOT_FOUND",
    409: "ALREADY_MEMBER",
    403: "TEAM_FULL",
    429: "RATE_LIMITED",
  };
  const errCode = data.code || byStatus[res.status] || "UNKNOWN";
  throw new InviteError(errCode, MESSAGES[errCode] || MESSAGES.UNKNOWN);
}

export async function joinTeamWithCode(rawCode) {
  const code = normalizeInviteCode(rawCode);
  return USE_MOCK ? mockJoin(code) : realJoin(code);
}