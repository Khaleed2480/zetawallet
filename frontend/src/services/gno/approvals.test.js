import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeCalls } from "./approvals.js";

test("a newer approval replaces the remembered one and nothing is lost", () => {
  const merged = mergeCalls([{ id: "a", height: 9 }], [{ id: "a", height: 1 }, { id: "b", height: 2 }]);
  assert.deepEqual(new Map(merged.map((c) => [c.id, c.height])), new Map([["a", 9], ["b", 2]]));
});
