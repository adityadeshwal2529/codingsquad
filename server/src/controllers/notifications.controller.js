import { z } from "zod";
import { Notification } from "../models/Engagement.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const readSchema = z.object({ ids: z.array(z.string()).optional() });

// GET /api/notifications
export const list = asyncHandler(async (req, res) => {
  const [items, unread] = await Promise.all([
    Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(40).lean(),
    Notification.countDocuments({ userId: req.user._id, read: false }),
  ]);
  res.json({ success: true, unread, notifications: items.map((n) => ({ ...n, id: n._id })) });
});

// POST /api/notifications/read  { ids? }  (no ids = mark everything read)
export const markRead = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id, read: false };
  if (req.body.ids?.length) filter._id = { $in: req.body.ids };
  await Notification.updateMany(filter, { $set: { read: true } });
  res.json({ success: true });
});
