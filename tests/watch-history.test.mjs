import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addWatchEntry,
  latestWatchedAt,
  normalizeRating,
  removeWatchEntryAt,
  sortWatchHistory,
  updateWatchEntry,
} from "../src/lib/watch-history.ts";

test("normalizeRating clamps to 1-10 integer values or null", () => {
  assert.equal(normalizeRating(null), null);
  assert.equal(normalizeRating(0), null);
  assert.equal(normalizeRating(-2), null);
  assert.equal(normalizeRating(0.2), 1);
  assert.equal(normalizeRating(3.74), 4);
  assert.equal(normalizeRating(7.2), 7);
  assert.equal(normalizeRating(8), 8);
  assert.equal(normalizeRating(12), 10);
});

test("addWatchEntry keeps chronological descending order and never lets an older date overwrite newer watchedAt", () => {
  const jan = new Date("2025-01-10T12:00:00Z").valueOf();
  const mar = new Date("2025-03-20T12:00:00Z").valueOf();
  const feb = new Date("2025-02-15T12:00:00Z").valueOf();

  let state = addWatchEntry([], mar);
  assert.equal(state.watchedAt, mar);
  assert.deepEqual(state.watchHistory, [{ ts: mar }]);

  // Adding an older watch date must not overwrite watchedAt
  state = addWatchEntry(state.watchHistory, jan);
  assert.equal(state.watchedAt, mar);
  assert.deepEqual(state.watchHistory, [{ ts: mar }, { ts: jan }]);

  // Adding an undated entry stays at the end
  state = addWatchEntry(state.watchHistory, null);
  assert.equal(state.watchedAt, mar);
  assert.deepEqual(state.watchHistory, [{ ts: mar }, { ts: jan }, { ts: null }]);

  // Inserting a middle date sorts properly
  state = addWatchEntry(state.watchHistory, feb);
  assert.deepEqual(state.watchHistory, [{ ts: mar }, { ts: feb }, { ts: jan }, { ts: null }]);
});

test("updateWatchEntry re-sorts and recomputes watchedAt", () => {
  const jan = new Date("2025-01-10T12:00:00Z").valueOf();
  const feb = new Date("2025-02-15T12:00:00Z").valueOf();
  const apr = new Date("2025-04-01T12:00:00Z").valueOf();

  const initial = sortWatchHistory([{ ts: jan }, { ts: feb }]);
  const updated = updateWatchEntry(initial, 1, apr);
  assert.equal(updated.watchedAt, apr);
  assert.deepEqual(updated.watchHistory, [{ ts: apr }, { ts: feb }]);
});

test("removeWatchEntryAt updates watchedAt or returns null when only undated/empty remains", () => {
  const jan = new Date("2025-01-10T12:00:00Z").valueOf();
  const feb = new Date("2025-02-15T12:00:00Z").valueOf();

  const list = [{ ts: feb }, { ts: jan }, { ts: null }];
  const afterRemoveTop = removeWatchEntryAt(list, 0);
  assert.equal(afterRemoveTop.watchedAt, jan);
  assert.deepEqual(afterRemoveTop.watchHistory, [{ ts: jan }, { ts: null }]);

  const afterRemoveSecond = removeWatchEntryAt(afterRemoveTop.watchHistory, 0);
  assert.equal(afterRemoveSecond.watchedAt, null);
  assert.equal(latestWatchedAt(afterRemoveSecond.watchHistory), null);
  assert.deepEqual(afterRemoveSecond.watchHistory, [{ ts: null }]);
});
