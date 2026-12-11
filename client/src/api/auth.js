// REAL auth API (version 1: Google login only).
import { apiFetch } from "./http.js";
import { setCurrentUserId } from "./_me.js";

// Email sign up / log in come later. These constants are still used by the Signup page.
export const OTP_TTL_MS = 10 * 60 * 1000;
export const OTP_RESEND_MS = 30 * 1000;

// TEMPORARY: the pages that still use mock data read the user from here (api/_session.js).
// Delete this and the "mockUser" lines once every page uses the real API.
const MOCK_KEY = "mockUser";
function remember(user) {
  setCurrentUserId(user?.id);
  try {
    if (user) localStorage.setItem(MOCK_KEY, JSON.stringify(user));
    else localStorage.removeItem(MOCK_KEY);
  } catch {
    // storage can be blocked, the app still works
  }
  return user;
}

// ---------- Google sign-in (popup, works with our own "Continue with Google" button) ----------
const GSI_SRC = "https://accounts.google.com/gsi/client";
let gsiPromise = null;

function loadGoogleScript() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (!gsiPromise) {
    gsiPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = GSI_SRC;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => {
        gsiPromise = null;
        reject(new Error("login_failed"));
      };
      document.head.appendChild(s);
    });
  }
  return gsiPromise;
}

// Load early so the popup opens instantly when the button is clicked
loadGoogleScript().catch(() => {});

function getGoogleAccessToken() {
  return new Promise((resolve, reject) => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      console.error("VITE_GOOGLE_CLIENT_ID is missing in the frontend .env file");
      return reject(new Error("login_failed"));
    }
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: "openid email profile",
      callback: (resp) => {
        if (resp.error) reject(new Error(resp.error === "access_denied" ? "access_denied" : "login_failed"));
        else resolve(resp.access_token);
      },
      // popup closed or blocked
      error_callback: (err) => reject(new Error(err?.type === "popup_closed" ? "access_denied" : "login_failed")),
    });
    client.requestAccessToken();
  });
}

// POST /api/auth/google
export async function loginWithGoogle() {
  await loadGoogleScript();
  const accessToken = await getGoogleAccessToken();
  const data = await apiFetch("/api/auth/google", { method: "POST", body: { accessToken } });
  return remember(data.user);
}

// GET /api/auth/me  (null when logged out)
export async function getMe() {
  try {
    const data = await apiFetch("/api/auth/me");
    return remember(data.user);
  } catch {
    return remember(null);
  }
}

// POST /api/auth/logout
export async function logout() {
  try {
    await apiFetch("/api/auth/logout", { method: "POST" });
  } finally {
    remember(null);
  }
}

// ---------- Not available in this version ----------
const disabled = () => {
  throw new Error("email_login_disabled");
};
export const requestSignupOtp = disabled;
export const verifySignupOtp = disabled;
export const loginWithEmail = disabled;
