import { test } from "node:test";
import assert from "node:assert/strict";
import { THEMES, parseTheme } from "./theme.js";

test("light and dark are kept", () => {
  assert.equal(parseTheme("light"), "light");
  assert.equal(parseTheme("dark"), "dark");
});

test("anything else means system", () => {
  for (const value of [null, undefined, "", "system", "Dark", "blue"]) assert.equal(parseTheme(value), "system");
});

test("three themes in picker order", () => {
  assert.deepEqual(THEMES.map((t) => t.name), ["system", "light", "dark"]);
});
