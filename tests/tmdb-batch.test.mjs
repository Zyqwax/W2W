import test from "node:test";
import assert from "node:assert/strict";
import { fetchAndCacheMovies } from "../src/lib/tmdb.ts";

test("movie lists use cached batch data and fetch only missing localizations", async () => {
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options });
    if (url === "/api/data/movies/batch") return { ok: true, json: async () => [{ id: "1", title: "Cached", hasLocalization: true }, { id: "2", hasLocalization: false }] };
    return { ok: true, json: async () => ({ id: "2", title: "Fetched" }) };
  };
  try {
    assert.equal((await fetchAndCacheMovies([])).size, 0);
    assert.equal(requests.length, 0);
    const movies = await fetchAndCacheMovies([1, 1, 2]);
    assert.equal(requests.length, 2);
    assert.deepEqual(JSON.parse(requests[0].options.body).ids, ["1", "2"]);
    assert.match(requests[1].url, /id=2/);
    assert.equal(movies.get("1").title, "Cached");
    assert.equal(movies.get("2").title, "Fetched");
  } finally { globalThis.fetch = originalFetch; }
});
