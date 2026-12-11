import { User } from "../models/User.js";
import { Notification } from "../models/Engagement.js";
import { emitToUser } from "../utils/realtime.js";
import { emailHtml, sendMail } from "./mailer.js";

/**
 * In-app notification (+ real-time push) and optionally an email.
 * emailKey must be one of user.emailPrefs keys; the email is skipped if the user turned it off.
 */
export async function notify(userIds, { type, title, body = "", link = "", emailKey = null }) {
  const ids = [...new Set(userIds.map(String))];
  if (!ids.length) return;

  const users = await User.find({ _id: { $in: ids } }).select("email name emailPrefs");
  if (!users.length) return;

  const docs = await Notification.insertMany(users.map((u) => ({ userId: u._id, type, title, body, link })));
  for (const d of docs) {
    emitToUser(d.userId, "notification:new", {
      id: d._id,
      type,
      title,
      body,
      link,
      read: false,
      createdAt: d.createdAt,
    });
  }

  if (!emailKey) return;
  await Promise.allSettled(
    users
      .filter((u) => u.emailPrefs?.[emailKey] !== false)
      .map((u) =>
        sendMail({ userId: u._id, to: u.email, subject: title, html: emailHtml({ title, body, link }), type })
      )
  );
}
