import { Activity } from "../models/Engagement.js";

// Team activity feed. Never throws (a feed failure must not break the main action).
export async function logActivity(teamId, userId, type, text, meta = {}) {
  try {
    await Activity.create({ teamId, userId, type, text, meta });
  } catch (err) {
    console.error("Activity log failed:", err.message);
  }
}
