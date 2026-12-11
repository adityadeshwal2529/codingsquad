import { addDays } from "../utils/ist.js";

/**
 * POTD streak ending at todayKey. Leave days freeze the streak (skipped, neither counted nor breaking).
 * If today is not solved yet the streak is not broken (the day is still running).
 */
export function computeStreak(solvedDates, leaveDates, todayKey) {
  let d = todayKey;
  if (!solvedDates.has(d) && !leaveDates.has(d)) d = addDays(d, -1);

  let streak = 0;
  for (let i = 0; i < 500; i++) {
    if (leaveDates.has(d)) {
      d = addDays(d, -1);
      continue;
    }
    if (!solvedDates.has(d)) break;
    streak++;
    d = addDays(d, -1);
  }
  return streak;
}
