import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import { OAuth2Client } from "google-auth-library";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

const SCOPE = "https://www.googleapis.com/auth/calendar.events";

function oauthClient() {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    throw new AppError("Google Calendar is not configured on the server", 500);
  }
  return new OAuth2Client(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET, `${env.SERVER_URL}/api/meetings/google/callback`);
}

// Calendar permission is asked only the first time someone creates a meeting (not at login)
export function getAuthUrl(userId, returnTo = "settings") {
  const state = jwt.sign({ sub: String(userId), purpose: "gcal", returnTo }, env.JWT_SECRET, { expiresIn: "10m" });
  return oauthClient().generateAuthUrl({ access_type: "offline", prompt: "consent", scope: [SCOPE], state });
}

export async function handleCallback(code, state) {
  const payload = jwt.verify(state, env.JWT_SECRET);
  if (payload.purpose !== "gcal") throw new AppError("Invalid state", 400);

  const { tokens } = await oauthClient().getToken(code);
  if (!tokens.refresh_token) {
    throw new AppError("Google did not return a refresh token. Remove Coding Squad from your Google account access and try again.", 400);
  }
  await User.updateOne(
    { _id: payload.sub },
    { $set: { "google.refreshToken": tokens.refresh_token, "google.calendarConnected": true } }
  );
  return payload.returnTo === "meetings" ? "meetings" : "settings";
}

// Creates a calendar event with a Meet link and invites attendees. Returns { eventId, meetLink }.
export async function createMeetEvent(user, { title, description, startTime, durationMins, attendeeEmails }) {
  const client = oauthClient();
  client.setCredentials({ refresh_token: user.google.refreshToken });

  let accessToken;
  try {
    accessToken = (await client.getAccessToken()).token;
  } catch {
    // Access was revoked: ask the user to connect again
    await User.updateOne({ _id: user._id }, { $set: { "google.calendarConnected": false }, $unset: { "google.refreshToken": 1 } });
    throw new AppError("Google Calendar access expired. Please connect again.", 409, {
      code: "CALENDAR_NOT_CONNECTED",
      authUrl: getAuthUrl(user._id),
    });
  }

  const start = new Date(startTime);
  const end = new Date(start.getTime() + durationMins * 60000);

  const res = await fetch(
    "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all",
    {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        summary: title,
        description,
        start: { dateTime: start.toISOString() },
        end: { dateTime: end.toISOString() },
        attendees: attendeeEmails.map((email) => ({ email })),
        conferenceData: { createRequest: { requestId: nanoid(), conferenceSolutionKey: { type: "hangoutsMeet" } } },
        reminders: { useDefault: true },
      }),
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new AppError(`Google Calendar error: ${data?.error?.message || res.status}`, 502);

  const meetLink = data.hangoutLink || data.conferenceData?.entryPoints?.find((e) => e.entryPointType === "video")?.uri || "";
  return { eventId: data.id, meetLink };
}
