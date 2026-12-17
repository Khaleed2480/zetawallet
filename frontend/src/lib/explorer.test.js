import test from "node:test";
import assert from "node:assert/strict";
import { txUrl } from "./explorer.js";

test("a transaction link keeps the whole hash and its network", () => {
  const hash = "aX/wA0hX+AkNUGiv9Ew6hqqQHFDKPcrv+knLFSjac5M=";
  const url = new URL(txUrl(hash, "onyx-1"));
  assert.equal(url.origin, "https://gnoscan.io");
  assert.equal(url.searchParams.get("txhash"), hash);
  assert.equal(url.searchParams.get("chainId"), "onyx-1");
  assert.ok(url.search.includes("%2B"), "a plus sign must not turn into a space");
});
