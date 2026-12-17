import { test } from "node:test";
import assert from "node:assert/strict";
import { describe } from "../gno/transactions.js";
import { explainTransaction, pickTransaction } from "./explain.js";

const gns = "gno.land/r/gnoswap/gns.GNS";
const tokens = [{ key: gns, symbol: "GNS", decimals: 6 }];
const order = { func: "ExactInSwapRoute", pkg_path: "gno.land/r/gnoswap/router", args: ["gno.land/r/gnoland/wugnot.wugnot", gns, "4000000", "route", "100", "16190136", "1", ""] };
const swap = { ...describe(order, "me", tokens), status: "success", fee: "0.27 GNOT", network: "Gno.land mainnet", chainId: "gnoland-1", time: "3 mins ago", hash: "A" };

test("history names the tokens and amounts", () => {
  assert.equal(swap.title, "Swapped 4 GNOT for GNS");
  const sent = describe({ func: "Transfer", pkg_path: "gno.land/r/gnoswap/gns", args: ["g1friend", "2500000"] }, "me", tokens);
  assert.deepEqual([sent.type, sent.title, sent.to], ["send", "Sent 2.5 GNS", "g1friend"]);
});

test("a swap is explained with its real tokens and amounts", () => {
  const reply = explainTransaction(swap);
  assert.match(reply.text, /swapped \*\*4 GNOT\*\* for GNS/);
  assert.match(reply.text, /at least \*\*16\.190136 GNS\*\*/);
  assert.equal(reply.card.hash, "A");
});

test("a failed swap never claims that tokens arrived", () => {
  const reply = explainTransaction({ ...swap, status: "failed" });
  assert.match(reply.text, /tried to swap.*did not go through/);
  assert.ok(!reply.card.rows.some((r) => r.label.startsWith("Received")));
});

test("the pressed transaction wins over one with the same title", () => {
  const list = [swap, { ...swap, hash: "B" }, { ...swap, hash: "C", title: "Received 1 GNOT" }];
  assert.equal(pickTransaction(list, { hash: "B" }).hash, "B");
  assert.equal(pickTransaction(list, { title: "Received 1 GNOT" }).hash, "C");
  assert.equal(pickTransaction(list, {}).hash, "A");
  assert.equal(pickTransaction(list, { hash: "missing" }), null);
});
