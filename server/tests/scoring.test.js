import test from "node:test";
import assert from "node:assert/strict";
import { computePoints, computeScore, rankMembers, pickBestAndWorst } from "../src/services/scoring.js";
import { computeStreak } from "../src/services/streak.math.js";
import { weekStartKey, addDays, dateKey } from "../src/utils/ist.js";

test("points: easy 1, medium 3, hard 5 + bonuses", () => {
  assert.equal(computePoints({ easy: 2, medium: 1, hard: 1, potdDays: 3, contests: 1 }), 2 + 3 + 5 + 6 + 5);
});

test("score is divided by active days", () => {
  assert.equal(computeScore(14, 7), 2);
  assert.equal(computeScore(14, 4), 3.5);
  assert.equal(computeScore(14, 0), 0);
});

const row = (name, score, streak, hard, activeDays = 7) => ({ name, score, streak, hard, activeDays });

test("ties: longer streak first, then more hard problems", () => {
  const ranked = rankMembers([row("a", 5, 2, 1), row("b", 5, 4, 0), row("c", 5, 4, 3), row("d", 9, 0, 0)]);
  assert.deepEqual(ranked.map((r) => r.name), ["d", "c", "b", "a"]);
});

test("members with no active days are not ranked", () => {
  const ranked = rankMembers([row("a", 5, 0, 0), row("b", 0, 0, 0, 0)]);
  assert.equal(ranked.find((r) => r.name === "b").rank, 0);
});

test("last place needs at least 4 active days", () => {
  const ranked = rankMembers([row("a", 9, 0, 0), row("b", 5, 0, 0), row("c", 1, 0, 0, 3)]);
  const { best, worst } = pickBestAndWorst(ranked);
  assert.equal(best.name, "a");
  assert.equal(worst.name, "b"); // c has only 3 active days, so it cannot be last
});

test("no last place when fewer than 2 members are eligible", () => {
  const ranked = rankMembers([row("a", 9, 0, 0), row("c", 1, 0, 0, 2)]);
  assert.equal(pickBestAndWorst(ranked).worst, null);
});

test("streak: leave days freeze it, a missed day breaks it", () => {
  const solved = new Set(["2026-11-20", "2026-11-21", "2026-11-24"]);
  const leave = new Set(["2026-11-22", "2026-11-23"]);
  assert.equal(computeStreak(solved, leave, "2026-11-24"), 3); // leave days neither count nor break
  assert.equal(computeStreak(new Set(["2026-11-20", "2026-11-24"]), new Set(), "2026-11-24"), 1);
  assert.equal(computeStreak(new Set(["2026-11-23"]), new Set(), "2026-11-24"), 1); // today not done yet: not broken
});

test("IST week starts on Monday", () => {
  assert.equal(weekStartKey(new Date("2026-11-24T10:00:00Z")), "2026-11-23"); // Tuesday
  // Sunday 23:30 IST is still the old week; Monday 00:30 IST is the new one
  assert.equal(weekStartKey(new Date("2026-11-29T18:00:00Z")), "2026-11-23");
  assert.equal(weekStartKey(new Date("2026-11-29T19:00:00Z")), "2026-11-30");
  assert.equal(addDays("2026-11-30", -7), "2026-11-23");
  assert.equal(dateKey(new Date("2026-11-29T19:00:00Z")), "2026-11-30");
});
