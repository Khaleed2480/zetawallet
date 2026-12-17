import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSell, unitsToSell } from "./sell.js";
import { parseIntent } from "./intents.js";
import { completeAnswer } from "./buyWords.js";
import { parseOrder, timeRefusal } from "./spending.js";

const sell = (part, token, to = "GNOT") => ({ type: "sell", part, token, to });

test("short sell requests are understood", () => {
  const cases = {
    "nice now sell it": sell(null, null),
    "Sell it": sell(null, null),
    "ok sell it back to GNOT": sell(null, null),
    "sell all": sell("all", null),
    "sell it all": sell("all", null),
    "sell everything": sell("all", null),
    "can you sell half of my GNS please": sell("half", "GNS"),
    "sell 25% of it": sell("25%", null),
    "sell all my GNS": sell("all", "GNS"),
    "sell 2.5 GNS": sell("2.5", "GNS"),
    "sell $5 of GNS": sell("$5", "GNS"),
    "swap all my GNS to GNOT": sell("all", "GNS"),
    "sell 2 GNS for wugnot": sell("2", "GNS", "wugnot"),
  };
  for (const [text, want] of Object.entries(cases)) assert.deepEqual(parseIntent(text), want, text);
});

test("questions, conditions and polite wishes never sell on their own", () => {
  for (const text of ["should I sell GNS?", "how do I sell?", "do not sell it"]) assert.equal(parseSell(text), null, text);
  for (const text of ["can you sell it", "i want to sell GNS", "sell GNS if it drops", "sell it when it doubles", "swap 1 GNOT to GNOT"]) assert.equal(parseSell(text, true), null, text);
  assert.deepEqual(parseSell("nice now sell it", true), sell(null, null));
});

test("the amount follows the words, and it means what was just bought", () => {
  const rules = { decimals: 6, bought: 4_000_000n, price: 0.5 };
  const units = (part, held = 20_000_000n) => unitsToSell({ part }, held, rules);
  assert.equal(units(null), 4_000_000n);
  assert.equal(units(null, 3_000_000n), 3_000_000n);
  assert.equal(units("all"), 20_000_000n);
  assert.equal(units("half"), 10_000_000n);
  assert.equal(units("25%"), 5_000_000n);
  assert.equal(units("2.5"), 2_500_000n);
  assert.equal(units("$5"), 10_000_000n);
});

test("a bare amount answers the question that was just asked, and nothing else", () => {
  const asks = { key: "gno.land/r/gnoswap/gns.GNS" };
  assert.deepEqual(parseOrder(completeAnswer("$5", asks)), { type: "buy", usd: "5", symbol: asks.key });
  assert.deepEqual(parseOrder(completeAnswer("ok 2 gnot", asks)), { type: "buy", amount: "2", symbol: asks.key });
  assert.deepEqual(parseOrder(completeAnswer("2", asks)), { type: "buy", amount: "2", symbol: asks.key });
  assert.equal(completeAnswer("$5", undefined), "$5");
  assert.equal(completeAnswer("is 2 enough?", asks), "is 2 enough?");
});

test("the AI does not act after its permission ends or outside its hours", () => {
  const now = new Date(2026, 11, 17, 12);
  const day = { fromHour: 0, toHour: 0 };
  assert.equal(timeRefusal(day, { expiresAt: now / 1000 + 10 }, now), null);
  assert.match(timeRefusal(day, { expiresAt: now / 1000 - 10 }, now), /ended/);
  assert.match(timeRefusal({ fromHour: 1, toHour: 5 }, { expiresAt: now / 1000 + 10 }, now), /outside the hours/);
});

test("prices and small talk are answered without the online AI", () => {
  assert.deepEqual(parseIntent("What is it worth?"), { type: "price", token: "it" });
  assert.deepEqual(parseIntent("what is the price of GNS?"), { type: "price", token: "GNS" });
  assert.deepEqual(parseIntent("GNS price"), { type: "price", token: "GNS" });
  assert.equal(parseIntent("thanks")?.type, "thanks");
  assert.equal(parseIntent("hello")?.type, "hello");
  assert.equal(parseIntent("what is staking?"), null);
  assert.equal(parseIntent("hey what is a gas fee?"), null);
});
