import { test } from "node:test";
import assert from "node:assert/strict";
import { describeActivity, describePermissions, parseAccount } from "./account.js";
import { parseIntent } from "./intents.js";

const network = { name: "Gno.land mainnet" };

test("questions about the account are understood", () => {
  for (const text of ["who can spend my tokens?", "can any app take my money?", "show my permissions"]) assert.equal(parseAccount(text)?.type, "permissions", text);
  for (const text of ["what did I spend today?", "what have I done today", "show my recent activity"]) assert.equal(parseAccount(text)?.type, "activity", text);
  for (const text of ["stop the AI from spending", "turn off AI spending"]) assert.equal(parseAccount(text)?.type, "stopAi", text);
});

test("other questions and orders keep their meaning", () => {
  for (const text of ["what is a gas fee?", "sell my GNS", "spend 1 GNOT on GNS", "what tokens can I buy?"]) assert.equal(parseAccount(text), null, text);
  assert.equal(parseIntent("what is GNS?").type, "price");
  for (const text of ["What is DEFI?", "what is an NFT?", "what is NFT?", "what is gas?"]) assert.equal(parseIntent(text), null, text);
});

test("an unlimited permission is pointed out", () => {
  assert.match(describePermissions([{ token: "GNS", unlimited: true, spender: "g1x" }], network).text, /no limit/);
  assert.match(describePermissions([], network).text, /No app can spend/);
});

test("only the last 24 hours are counted", () => {
  const now = Date.parse("2026-12-17T12:00:00Z");
  const list = [{ at: "2026-12-17T10:00:00Z", time: "2 hours ago", title: "Sent 1 GNOT" }, { at: "2026-12-15T10:00:00Z", time: "2 days ago", title: "Old" }];
  assert.equal(describeActivity(list, network, now).card.rows.length, 1);
  assert.match(describeActivity([], network, now).text, /no transactions/);
});
