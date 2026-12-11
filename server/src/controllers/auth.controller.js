import { OAuth2Client } from "google-auth-library";
import { z } from "zod";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { setAuthCookie, clearAuthCookie } from "../utils/token.js";

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);
const FAILED = "Google sign-in failed. Please try again.";

// Version 1: Google login only (email/password and OTP signup come later)

// ---------- Validation ----------
// The frontend's custom "Continue with Google" button sends an accessToken.
// `credential` (Google's own button ID token) is also accepted.
export const googleSchema = z
  .object({
    accessToken: z.string().min(10).optional(),
    credential: z.string().min(10).optional(),
  })
  .refine((v) => v.accessToken || v.credential, { message: "Google token is required" });

export const preferencesSchema = z
  .object({
    theme: z.enum(["light", "dark"]).optional(),
    emailPrefs: z
      .object({
        contestReminder: z.boolean().optional(),
        potdReminder: z.boolean().optional(),
        meetingReminder: z.boolean().optional(),
        leave: z.boolean().optional(),
        newDoubt: z.boolean().optional(),
        weeklySummary: z.boolean().optional(),
        penaltyResult: z.boolean().optional(),
      })
      .optional(),
  })
  .refine((v) => v.theme !== undefined || v.emailPrefs !== undefined, { message: "Nothing to update" });

// Returns { sub, email, email_verified, name, picture } for a valid Google token
async function readGoogleIdentity({ accessToken, credential }) {
  try {
    if (credential) {
      const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: env.GOOGLE_CLIENT_ID });
      return ticket.getPayload();
    }

    // Access token: check it was issued to OUR app, then read the profile
    const info = await googleClient.getTokenInfo(accessToken);
    if (info.aud !== env.GOOGLE_CLIENT_ID) throw new Error("token was issued for another app");

    const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) throw new Error(`userinfo failed (${res.status})`);
    return await res.json();
  } catch (err) {
    console.error("Google token check failed:", err.message);
    throw new AppError(FAILED, 401);
  }
}

// ---------- Handlers ----------

// POST /api/auth/google  { accessToken } or { credential }
export const googleLogin = asyncHandler(async (req, res) => {
  if (!env.GOOGLE_CLIENT_ID) throw new AppError("Google login is not configured on the server", 500);

  const g = await readGoogleIdentity(req.body);
  if (!g?.email || !g.email_verified) throw new AppError("Your Google email is not verified", 401);

  const email = g.email.toLowerCase();
  let user = await User.findOne({ $or: [{ googleId: g.sub }, { email }] });

  if (!user) {
    user = await User.create({
      googleId: g.sub,
      name: g.name || email.split("@")[0],
      email,
      photoUrl: g.picture || "",
    });
  } else if (!user.googleId) {
    user.googleId = g.sub;
    if (!user.photoUrl && g.picture) user.photoUrl = g.picture;
    await user.save();
  }

  setAuthCookie(res, user._id);
  res.json({ success: true, user });
});

// GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// POST /api/auth/logout
export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: "Logged out" });
});

// PATCH /api/auth/preferences  { theme?, emailPrefs? }
export const updatePreferences = asyncHandler(async (req, res) => {
  const { theme, emailPrefs } = req.body;
  if (theme) req.user.theme = theme;
  if (emailPrefs) {
    for (const [key, value] of Object.entries(emailPrefs)) req.user.emailPrefs[key] = value;
  }
  await req.user.save();
  res.json({ success: true, user: req.user });
});
