// Small fetch helper for the real backend. Cookies are sent with every call.
// In development the Vite proxy forwards /api to the backend (see vite.config.js).
export class ApiError extends Error {
  constructor(message, { status = 0, code, errors } = {}) {
    super(message);
    this.status = status;
    this.code = code; // e.g. "TEAM_FULL" (set by the backend)
    this.errors = errors; // field errors on validation failures
  }
}

export async function apiFetch(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(`${import.meta.env.VITE_API_ORIGIN || ""}${path}`, {
      method,
      credentials: "include",
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection.", { status: 0, code: "NETWORK" });
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // For form errors show the first field message (it is the useful one)
    const first = Array.isArray(data.errors) ? data.errors[0]?.message : null;
    throw new ApiError(first || data.message || "Request failed", { status: res.status, code: data.code, errors: data.errors });
  }
  return data;
}

// "?a=1&b=2" from an object (skips empty values)
export const qs = (params = {}) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));
  const s = q.toString();
  return s ? `?${s}` : "";
};
