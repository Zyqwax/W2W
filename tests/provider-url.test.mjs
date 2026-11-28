import { test } from "node:test";
import assert from "node:assert/strict";
import { safeProviderUrl } from "../src/lib/provider-url.ts";

test("accepts only HTTPS JustWatch links", () => {
  assert.equal(safeProviderUrl("https://www.justwatch.com/tr/film/example"), "https://www.justwatch.com/tr/film/example");
  for (const value of ["javascript:alert(1)", "http://www.justwatch.com/", "https://justwatch.com.evil.invalid/", "https://evil.invalid/", "https://justwatch.com@evil.invalid/", null]) {
    assert.equal(safeProviderUrl(value), null);
  }
});
