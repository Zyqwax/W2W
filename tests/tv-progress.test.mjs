import { test } from "node:test";
import assert from "node:assert/strict";
import { isAired, airedRegularEpisodes, progressFor, sortTvLibrary, compareWatchedSeries } from "../src/lib/tv.ts";
const ep = (season, number, date = "2020-01-01") => ({
  season_number: season,
  episode_number: number,
  air_date: date,
  name: `Episode ${number}`,
});
test("air dates exclude future and unknown episodes", () => {
  assert.equal(isAired(ep(1, 1, "2099-01-01")), false);
  assert.equal(isAired(ep(1, 1, null)), false);
  assert.equal(isAired(ep(1, 1, "2020-01-01"), "2020-01-01"), true);
  assert.equal(isAired(ep(1, 0)), false);
});
test("progress excludes specials and unaired episodes, orders next chronologically", () => {
  const catalog = [
    ep(2, 1),
    ep(1, 2),
    ep(0, 1),
    ep(1, 1),
    ep(2, 2, "2099-01-01"),
    ep(2, 3, null),
  ];
  const progress = progressFor(catalog, [
    { seasonNumber: 1, episodeNumber: 1 },
    { seasonNumber: 0, episodeNumber: 1 },
  ]);
  assert.equal(progress.total, 3);
  assert.equal(progress.watched, 1);
  assert.equal(progress.next.episode_number, 2);
  assert.equal(progress.next.season_number, 1);
});
test("undo restores the earliest unwatched episode; duplicate marks do not inflate progress", () => {
  const catalog = [ep(1, 1), ep(1, 2)];
  const complete = progressFor(catalog, [
    { seasonNumber: 1, episodeNumber: 1 },
    { seasonNumber: 1, episodeNumber: 1 },
    { seasonNumber: 1, episodeNumber: 2 },
  ]);
  assert.equal(complete.watched, 2);
  assert.equal(complete.next, null);
  const undone = progressFor(catalog, [{ seasonNumber: 1, episodeNumber: 2 }]);
  assert.equal(undone.next.episode_number, 1);
  assert.equal(undone.watched, 1);
});
test("empty catalog is valid", () =>
  assert.deepEqual(progressFor([], []), { total: 0, watched: 0, next: null }));
test("airedRegularEpisodes excludes specials (season 0) and unaired episodes across seasons", () => {
  const catalog = [
    ep(0, 1, "2020-01-01"),
    ep(0, 2, "2020-01-02"),
    ep(1, 1, "2020-01-01"),
    ep(1, 2, "2020-01-08"),
    ep(2, 1, "2021-01-01"),
    ep(2, 2, "2099-01-01"),
    ep(2, 3, null),
  ];
  assert.deepEqual(
    airedRegularEpisodes(catalog, "2025-01-01").map((e) => [
      e.season_number,
      e.episode_number,
    ]),
    [
      [1, 1],
      [1, 2],
      [2, 1],
    ],
  );
});
test("sortTvLibrary orders all series as watching, completed, watchlist, on_hold, dropped", () => {
  const input = [
    { series: { id: "1", name: "Dropped" }, state: { status: "dropped" } },
    { series: { id: "2", name: "Watchlist" }, state: { status: "watchlist" } },
    { series: { id: "3", name: "On Hold" }, state: { status: "on_hold" } },
    { series: { id: "4", name: "Completed" }, state: { status: "completed" } },
    { series: { id: "5", name: "Watching" }, state: { status: "watching" } },
  ];
  const sorted = sortTvLibrary(input);
  assert.deepEqual(
    sorted.map((x) => x.state.status),
    ["watching", "completed", "watchlist", "on_hold", "dropped"],
  );
  assert.equal(input[0].state.status, "dropped");
});
test("compareWatchedSeries excludes unstarted watchlist and partitions common, mine, and theirs", () => {
  const row = (id, status, watchedCount = 0) => ({
    series: { id, name: `Show ${id}` },
    state: { status },
    watchedCount,
  });
  const mine = [
    row("1", "watching", 3),
    row("2", "completed", 10),
    row("3", "watchlist", 0),
    row("4", "watchlist", 1),
  ];
  const theirs = [
    row("1", "completed", 12),
    row("4", "on_hold", 2),
    row("5", "watching", 4),
    row("6", "watchlist", 0),
  ];
  const result = compareWatchedSeries(mine, theirs);
  assert.deepEqual(
    result.common.map((x) => x.series.id),
    ["1", "4"],
  );
  assert.deepEqual(
    result.mine.map((x) => x.series.id),
    ["2"],
  );
  assert.deepEqual(
    result.theirs.map((x) => x.series.id),
    ["5"],
  );
});
