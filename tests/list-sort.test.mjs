import test from "node:test";
import assert from "node:assert/strict";
import { sortListItems } from "../src/lib/list-sort.ts";

test("list sorting respects Turkish names and handles missing release dates", () => {
  const movies = [
    { title: "Şehir", releaseDate: "2023-01-01" },
    { title: "Çiçek", releaseDate: null },
    { title: "Arı", releaseDate: "2020-01-01" },
  ];
  assert.deepEqual(sortListItems(movies, "title-asc", "tr").map((movie) => movie.title), ["Arı", "Çiçek", "Şehir"]);
  assert.deepEqual(sortListItems(movies, "release-new", "tr").map((movie) => movie.title), ["Şehir", "Arı", "Çiçek"]);
  assert.deepEqual(sortListItems(movies, "release-old", "tr").map((movie) => movie.title), ["Arı", "Şehir", "Çiçek"]);
  assert.equal(movies[0].title, "Şehir");
});
