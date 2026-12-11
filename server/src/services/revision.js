import { RevisionItem } from "../models/Practice.js";

// Adds a problem to the revision list once per source (e.g. "potd:2026-11-24")
export async function upsertRevision(userId, { title, url = "", difficulty = "", topics = [], reason = "", source, sourceKey }) {
  return RevisionItem.findOneAndUpdate(
    { userId, sourceKey },
    { $setOnInsert: { userId, title, url, difficulty, topics, reason, source, sourceKey, addedAt: new Date(), revised: false } },
    { upsert: true, new: true }
  );
}
