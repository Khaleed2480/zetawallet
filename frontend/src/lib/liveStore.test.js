import { test } from "node:test";
import assert from "node:assert/strict";
import { read, refresh, subscribe } from "./liveStore.js";

test("new data reaches every listener", async () => {
  let calls = 0;
  subscribe("a", () => (calls += 1));
  await refresh("a", async () => ["old"]);
  await refresh("a", async () => ["new", "old"]);
  assert.deepEqual(read("a").data, ["new", "old"]);
  assert.equal(calls, 2);
});

test("a failed refresh keeps the last good data", async () => {
  await refresh("b", async () => [1]);
  await refresh("b", async () => Promise.reject(new Error("offline")));
  assert.deepEqual(read("b"), { data: [1], error: null });
  await refresh("c", async () => Promise.reject(new Error("offline")));
  assert.equal(read("c").error.message, "offline");
});

test("screens that ask together share one request", async () => {
  let loads = 0;
  const load = async () => (loads += 1);
  await Promise.all([refresh("d", load), refresh("d", load)]);
  await refresh("d", load, 10_000);
  assert.equal(loads, 1);
});
