export const MIN = 60000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

const IST = "Asia/Kolkata";

export const pad = (n) => String(n).padStart(2, "0");

export const dayKey = (ms) => new Intl.DateTimeFormat("en-CA", { timeZone: IST }).format(ms);

export const fmtDate = (ms) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: IST, weekday: "short", day: "numeric", month: "short" }).format(ms);

export const fmtTime = (ms) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: IST, hour: "numeric", minute: "2-digit", hour12: true })
    .format(ms)
    .toLowerCase();

export const fmtCountdown = (ms) => {
  const m = Math.max(0, Math.floor(ms / MIN));
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  return d > 0 ? `${d}d ${h}h ${m % 60}m` : `${h}h ${m % 60}m`;
};