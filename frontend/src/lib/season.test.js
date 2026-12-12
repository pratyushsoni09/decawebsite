// Run with: node --test frontend/src/lib/season.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { isChristmas } from "./season.js";

test("on during the season", () => {
  assert.equal(isChristmas(new Date(2026, 11, 12)), true);
  assert.equal(isChristmas(new Date(2026, 11, 25)), true);
  assert.equal(isChristmas(new Date(2027, 0, 1)), true);
});

test("on until the last moment of 6 January", () => {
  assert.equal(isChristmas(new Date(2027, 0, 6, 23, 59, 59)), true);
});

test("off from 7 January, and it does not come back by itself", () => {
  assert.equal(isChristmas(new Date(2027, 0, 7)), false);
  assert.equal(isChristmas(new Date(2027, 11, 25)), false);
});
