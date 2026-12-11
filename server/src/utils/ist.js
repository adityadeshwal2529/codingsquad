// All weekly boundaries use IST (UTC+5:30). Dates are stored as "YYYY-MM-DD" strings.
const IST_MS = 5.5 * 60 * 60 * 1000;

const shifted = (d) => new Date(d.getTime() + IST_MS);

export const dateKey = (d = new Date()) => shifted(d).toISOString().slice(0, 10);

// LeetCode's daily problem rolls over at 00:00 UTC (05:30 IST), so POTD uses the UTC date
export const potdDateKey = (d = new Date()) => d.toISOString().slice(0, 10);

// Instant of 00:00 IST for a date key
export const fromDateKey = (key) => new Date(Date.parse(`${key}T00:00:00Z`) - IST_MS);

export function addDays(key, n) {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// Monday of the IST week containing d
export function weekStartKey(d = new Date()) {
  const t = shifted(d);
  const dow = (t.getUTCDay() + 6) % 7; // Mon=0 ... Sun=6
  t.setUTCDate(t.getUTCDate() - dow);
  return t.toISOString().slice(0, 10);
}

export const weekDays = (weekKey) => Array.from({ length: 7 }, (_, i) => addDays(weekKey, i));

export function rangeKeys(startKey, endKey) {
  const out = [];
  let k = startKey;
  while (k <= endKey && out.length < 800) {
    out.push(k);
    k = addDays(k, 1);
  }
  return out;
}

export const isDateKey = (s) =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
