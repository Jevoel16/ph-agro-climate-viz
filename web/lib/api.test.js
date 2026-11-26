import { test } from "node:test";
import assert from "node:assert/strict";
import { errorMessage } from "./api.js";

test("error message prefers the API's own message", () => {
  assert.equal(errorMessage({ error: { message: "No province named 'X'." } }, 404, true), "No province named 'X'.");
});

test("an empty error body in dev means uvicorn isn't running", () => {
  assert.match(errorMessage(null, 500, true), /uvicorn/);
  assert.doesNotMatch(errorMessage(null, 500, false), /uvicorn/);
});
