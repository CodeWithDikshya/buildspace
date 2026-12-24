import assert from "node:assert/strict";
import { test } from "node:test";
import {
  calculateLevel,
  calculateLevelProgress,
  calculateNextLevelPoints,
  getActiveStreak,
  nextStreak,
  rankByPoints,
} from "../lib/levels";

const day = (value: string) => new Date(`${value}T10:00:00Z`);

test("a new level starts every 100 points", () => {
  assert.equal(calculateLevel(0), 1);
  assert.equal(calculateLevel(99), 1);
  assert.equal(calculateLevel(100), 2);
  assert.equal(calculateNextLevelPoints(2), 200);
  assert.equal(calculateLevelProgress(250), 50);
});

test("a streak grows once a day and restarts after a missed day", () => {
  assert.equal(nextStreak(0, null, day("2026-12-24")), 1);
  assert.equal(nextStreak(4, day("2026-12-24"), day("2026-12-24")), 4);
  assert.equal(nextStreak(4, day("2026-12-23"), day("2026-12-24")), 5);
  assert.equal(nextStreak(4, day("2026-12-22"), day("2026-12-24")), 1);
  assert.equal(nextStreak(4, day("2026-12-31"), day("2027-01-01")), 5);
});

test("the streak on screen survives today but not a missed day", () => {
  const user = { currentStreak: 7, lastActive: day("2026-12-23") };
  assert.equal(getActiveStreak(user, day("2026-12-24")), 7);
  assert.equal(getActiveStreak(user, day("2026-12-25")), 0);
  assert.equal(getActiveStreak({ currentStreak: 7, lastActive: null }), 0);
});

test("equal points share a rank", () => {
  const ranks = rankByPoints(
    [300, 200, 200, 100].map((points) => ({ points }))
  ).map((e) => e.rank);
  assert.deepEqual(ranks, [1, 2, 2, 4]);
});
