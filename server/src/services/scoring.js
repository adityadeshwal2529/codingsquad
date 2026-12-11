import { SCORING } from "../config/constants.js";

export const round2 = (n) => Math.round(n * 100) / 100;

export function computePoints({ easy = 0, medium = 0, hard = 0, potdDays = 0, contests = 0 }, S = SCORING) {
  return easy * S.easy + medium * S.medium + hard * S.hard + potdDays * S.potdBonus + contests * S.contestBonus;
}

// Score is divided by active days, so approved leave does not lower anyone unfairly
export const computeScore = (points, activeDays) => (activeDays > 0 ? round2(points / activeDays) : 0);

// Ties: longer streak, then more hard problems. Members with 0 active days are not ranked.
export function rankMembers(rows) {
  const active = rows
    .filter((r) => r.activeDays > 0)
    .sort((a, b) => b.score - a.score || b.streak - a.streak || b.hard - a.hard)
    .map((r, i) => ({ ...r, rank: i + 1 }));
  const inactive = rows.filter((r) => r.activeDays <= 0).map((r) => ({ ...r, rank: 0 }));
  return [...active, ...inactive];
}

// Last place needs at least `minActive` active days; with fewer than 2 eligible members there is no last place
export function pickBestAndWorst(ranked, minActive = SCORING.minActiveDaysForLast) {
  const best = ranked.find((r) => r.rank > 0) || null;
  const eligible = ranked.filter((r) => r.rank > 0 && r.activeDays >= minActive);
  const worst = eligible.length >= 2 ? eligible[eligible.length - 1] : null;
  return { best, worst };
}
