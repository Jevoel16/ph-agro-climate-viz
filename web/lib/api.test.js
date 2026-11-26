import { test } from "node:test";
import assert from "node:assert/strict";
import { offlineMessage } from "./api.js";

test("offline message tells you to start uvicorn only for a local API", () => {
  assert.match(offlineMessage("http://localhost:4113"), /uvicorn/);
  assert.doesNotMatch(offlineMessage("https://ph-agro-climate-api.vercel.app"), /uvicorn|vercel\.app/);
});
