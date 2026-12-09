import { test } from "node:test";
import assert from "node:assert/strict";
import { PAGES, nextPage } from "./pages.js";

test("each page points to the one after it", () => {
  assert.equal(nextPage("/").href, "/itd112");
  assert.equal(nextPage("/model").href, "/what-if");
});

test("the last page and unknown pages have no next page", () => {
  assert.equal(nextPage(PAGES.at(-1).href), null);
  assert.equal(nextPage("/nowhere"), null);
});
