import test from "node:test";
import assert from "node:assert/strict";
import { requiredApprovals, daysInclusive, daysPerMonth, rangesOverlap } from "../src/services/leave.math.js";

test("2/3 of eligible voters, rounded up (spec examples)", () => {
  assert.equal(requiredApprovals(2), 2); // team of 3 -> 2 approvals
  assert.equal(requiredApprovals(4), 3); // team of 5 -> 3 of the other 4
  assert.equal(requiredApprovals(6), 4); // team of 7 -> 4 of the other 6
  assert.equal(requiredApprovals(1), 1); // team of 2 -> 1
  assert.equal(requiredApprovals(3), 2); // team of 4 -> 2
  assert.equal(requiredApprovals(5), 4); // team of 6 -> 4 of 5
});

test("leave day counting", () => {
  assert.equal(daysInclusive("2026-11-24", "2026-11-24"), 1);
  assert.equal(daysInclusive("2026-11-24", "2026-11-26"), 3);
  assert.deepEqual(daysPerMonth("2026-11-29", "2026-12-01"), { "2026-11": 2, "2026-12": 1 });
});

test("overlap check", () => {
  assert.equal(rangesOverlap("2026-11-01", "2026-11-03", "2026-11-03", "2026-11-05"), true);
  assert.equal(rangesOverlap("2026-11-01", "2026-11-02", "2026-11-03", "2026-11-05"), false);
});
