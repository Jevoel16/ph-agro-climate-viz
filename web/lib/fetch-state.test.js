import { test } from "node:test";
import assert from "node:assert/strict";
import { EVENT, STATUS, initialState, transition } from "./fetch-state.js";

const loading = { status: STATUS.LOADING };

test("idle starts loading on FETCH", () => {
  assert.deepEqual(transition(initialState, { type: EVENT.FETCH }), loading);
});

test("loading resolves to success with the data", () => {
  assert.deepEqual(transition(loading, { type: EVENT.RESOLVE, data: [1] }), { status: STATUS.SUCCESS, data: [1] });
});

test("loading rejects to failed with the error", () => {
  assert.deepEqual(transition(loading, { type: EVENT.REJECT, error: "down" }), { status: STATUS.FAILED, error: "down" });
});

test("success and failed go back to loading on FETCH, without old data", () => {
  assert.deepEqual(transition({ status: STATUS.SUCCESS, data: [1] }, { type: EVENT.FETCH }), loading);
  assert.deepEqual(transition({ status: STATUS.FAILED, error: "x" }, { type: EVENT.FETCH }), loading);
});

test("a late RESOLVE outside loading is ignored", () => {
  const idle = initialState;
  assert.equal(transition(idle, { type: EVENT.RESOLVE, data: [1] }), idle);
  const failed = { status: STATUS.FAILED, error: "x" };
  assert.equal(transition(failed, { type: EVENT.RESOLVE, data: [1] }), failed);
});

test("an unknown event leaves the state alone", () => {
  assert.equal(transition(loading, { type: "NOPE" }), loading);
});
