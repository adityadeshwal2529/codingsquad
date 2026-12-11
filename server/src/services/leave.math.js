import { addDays } from "../utils/ist.js";

// 2/3 of eligible voters (everyone except the requester), rounded up.
// 3-person team -> 2, 5 -> 3 (of 4), 7 -> 4 (of 6)
export const requiredApprovals = (eligibleVoters) => Math.ceil((eligibleVoters * 2) / 3);

export function daysInclusive(startKey, endKey) {
  return Math.round((Date.parse(`${endKey}T00:00:00Z`) - Date.parse(`${startKey}T00:00:00Z`)) / 86400000) + 1;
}

// { "2026-11": 2, "2026-12": 1 }
export function daysPerMonth(startKey, endKey) {
  const out = {};
  for (let k = startKey, i = 0; k <= endKey && i < 400; k = addDays(k, 1), i++) {
    const m = k.slice(0, 7);
    out[m] = (out[m] || 0) + 1;
  }
  return out;
}

export const rangesOverlap = (aStart, aEnd, bStart, bEnd) => aStart <= bEnd && bStart <= aEnd;
