import test from "node:test";
import assert from "node:assert/strict";
import { clearMovieCache, fetchAndCacheMovies } from "../src/lib/tmdb.ts";

test("movie lists use cached batch data, fetch only missing localizations, and reuse client cache", async () => {
  clearMovieCache();
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options });
    if (url === "/api/data/movies/batch") {
      const { ids } = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ids.map((id) => (id === "1"
          ? { id: "1", title: "Cached", hasLocalization: true }
          : id === "3"
            ? { id: "3", title: "Third", hasLocalization: true }
            : { id, hasLocalization: false })),
      };
    }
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

    // Repeated call for cached IDs makes 0 network requests
    const cachedRepeat = await fetchAndCacheMovies([1, 2]);
    assert.equal(requests.length, 2);
    assert.equal(cachedRepeat.get("1").title, "Cached");
    assert.equal(cachedRepeat.get("2").title, "Fetched");

    // Partial cache hit requests only the uncached ID ("3")
    const partial = await fetchAndCacheMovies([1, 3]);
    assert.equal(requests.length, 3);
    assert.deepEqual(JSON.parse(requests[2].options.body).ids, ["3"]);
    assert.equal(partial.get("1").title, "Cached");
    assert.equal(partial.get("3").title, "Third");
  } finally {
    clearMovieCache();
    globalThis.fetch = originalFetch;
  }
});
