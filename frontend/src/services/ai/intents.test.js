import { test } from "node:test";
import assert from "node:assert/strict";
import { parseIntent, describeLookup } from "./intents.js";

const address = "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5";

test("commands are understood", () => {
  assert.deepEqual(parseIntent("Swap 2.5 gnot to GNS please"), { type: "swap", amount: "2.5", from: "GNOT", to: "GNS" });
  assert.deepEqual(parseIntent("buy GNS with 10 GNOT"), { type: "swap", amount: "10", from: "GNOT", to: "GNS" });
  assert.deepEqual(parseIntent(`send 1 GNOT to ${address}`), { type: "send", amount: "1", token: "GNOT", to: address });
  assert.deepEqual(parseIntent("send 20 to my friend"), { type: "send", amount: "20", token: "GNOT", to: "" });
  assert.deepEqual(parseIntent("never send more than 5 GNOT"), { type: "limit", amount: "5" });
  assert.deepEqual(parseIntent("is gno.land/r/demo/game safe?"), { type: "check", target: "gno.land/r/demo/game" });
});

test("balance questions are answered from the chain", () => {
  for (const text of ["Check my wallet balance", "what is my balance?", "How much GNOT do I have"]) assert.equal(parseIntent(text)?.type, "balance");
});

test("transaction questions are answered from the chain", () => {
  assert.deepEqual(parseIntent("Explain my latest transaction"), { type: "explain", title: "" });
  assert.deepEqual(parseIntent("Explain my transaction: Swapped on router"), { type: "explain", title: "Swapped on router" });
  assert.deepEqual(parseIntent("Explain this transaction: Sent 1 GNOT (1 GNOT on Onyx testnet)")?.type, "explain");
});

test("questions go to the AI", () => {
  for (const text of ["What is a gas fee?", "How do I send crypto?", "Explain swaps", "What is a transaction?", `who is ${address}`]) assert.equal(parseIntent(text), null);
});

test("a lookup never claims an app is safe", () => {
  const text = describeLookup({ exists: true, isApp: true, notes: { warnings: 0, vouches: 9 }, ageDays: 40 });
  assert.match(text, /not proof/);
});
