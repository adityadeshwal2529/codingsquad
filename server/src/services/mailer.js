import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { EmailLog } from "../models/Engagement.js";

let transporter; // undefined = not built yet, false = SMTP not configured

function getTransport() {
  if (transporter !== undefined) return transporter;
  if (!env.SMTP_HOST) {
    transporter = false;
    return transporter;
  }
  const port = env.SMTP_PORT || 587;
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
  });
  return transporter;
}

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function emailHtml({ title, body, link }) {
  const url = link ? `${env.CLIENT_URL}${link}` : "";
  return `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:16px">
  <h2 style="margin:0 0 8px">${esc(title)}</h2>
  <p style="white-space:pre-line;color:#333">${esc(body)}</p>
  ${url ? `<p><a href="${esc(url)}" style="background:#16a34a;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Open Coding Squad</a></p>` : ""}
  <p style="color:#888;font-size:12px">You can change which emails you get in Settings.</p></div>`;
}

export async function sendMail({ userId, to, subject, html, type }) {
  const t = getTransport();
  const log = (status, error) => EmailLog.create({ userId, to, subject, type, status, error }).catch(() => {});

  if (!t) {
    console.log(`[mail:dev] to=${to} subject="${subject}"`);
    return log("skipped");
  }
  try {
    await t.sendMail({ from: env.MAIL_FROM || env.SMTP_USER, to, subject, html });
    await log("sent");
  } catch (err) {
    console.error("Email failed:", err.message);
    await log("failed", err.message);
  }
}
