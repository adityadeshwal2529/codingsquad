import test from "node:test";
import assert from "node:assert/strict";
import { generateInviteCode, isValidCodeFormat, normalizeCode } from "../src/services/inviteCode.js";

test("invite codes are 8 chars with no ambiguous characters", () => {
  for (let i = 0; i < 500; i++) {
    const code = generateInviteCode();
    assert.equal(code.length, 8);
    assert.match(code, /^[2-9A-HJ-NP-Z]{8}$/);
    assert.ok(!/[01OI]/.test(code));
  }
});

test("codes are normalized and validated", () => {
  assert.equal(normalizeCode("  abcd2345 "), "ABCD2345");
  assert.equal(isValidCodeFormat("ABCD2345"), true);
  assert.equal(isValidCodeFormat("ABCD234O"), false); // has the letter O
  assert.equal(isValidCodeFormat("SHORT"), false);
});
