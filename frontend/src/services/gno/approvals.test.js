import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeCalls, searchCalls } from "./approvals.js";

test("a newer approval replaces the remembered one and nothing is lost", () => {
  const merged = mergeCalls([{ id: "a", height: 9 }], [{ id: "a", height: 1 }, { id: "b", height: 2 }]);
  assert.deepEqual(new Map(merged.map((c) => [c.id, c.height])), new Map([["a", 9], ["b", 2]]));
});

test("a search that fails carries on from the last saved step", async () => {
  let saved = null;
  let broken = true;
  const ranges = [];
  const search = async (after, upTo) => {
    if (broken && after < 500_000) throw new Error("TIMEOUT");
    ranges.push([after, upTo]);
    return after === 0 ? [{ id: "old" }] : [];
  };
  const run = (latest) => searchCalls({ search, latest, done: saved, onStep: (state) => void (saved = state) });

  await assert.rejects(run(1_200_000));
  broken = false;
  assert.deepEqual(await run(1_200_010), [{ id: "old" }]);
  assert.deepEqual(ranges, [[700_000, 1_200_000], [1_200_000, 1_200_010], [200_000, 700_000], [0, 200_000]]);
});
