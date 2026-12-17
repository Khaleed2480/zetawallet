import { test } from "node:test";
import assert from "node:assert/strict";
import { inHours, parseOrder, pathsFor, refusalFor, safeForAi } from "./spending.js";
import { remainingOf } from "../gno/session.js";
import { normalizeMessage } from "../gno/messages.js";
import { answerLocally, parseIntent } from "./intents.js";

const to = "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5";
const now = new Date(2026, 11, 15, 12);
const seconds = now.getTime() / 1000;
const settings = { canBuy: true, canSend: true, fromHour: 0, toHour: 0 };
const session = { cap: 10_000_000n, used: 4_000_000n, period: 86_400, periodStart: seconds - 100, expiresAt: seconds + 1000 };
const refuse = (order, s = {}, k = {}) => refusalFor(order, { ...settings, ...s }, { ...session, ...k }, now);
const send = (amount) => ({ type: "send", amount, to });

test("clear orders are read", () => {
  assert.deepEqual(parseOrder(`Send 1.5 GNOT to ${to}.`), { type: "send", amount: "1.5", to });
  assert.deepEqual(parseOrder("please swap 2 gnot to GNS"), { type: "buy", amount: "2", symbol: "GNS" });
  assert.deepEqual(parseOrder("Buy some GNS with 2 GNOT"), { type: "buy", amount: "2", symbol: "GNS" });
  for (const text of ["buy 1 GNOT worth of GNS", "spend 1 GNOT on GNS", "use 1 GNOT to buy GNS"]) assert.deepEqual(parseOrder(text), { type: "buy", amount: "1", symbol: "GNS" }, text);
});

test("questions, conditions and vague text never spend", () => {
  for (const text of [
    "what happens if I swap 2 GNOT to GNS?", "swap 2 GNOT to GNS if the price drops", "do not send 5 GNOT to " + to,
    `send 5 to ${to}`, `send 5 GNOT to ${to} tomorrow`, "swap 5 GNS to GNOT", "sell 5 GNS", "buy GNS", "buy 5 GNS", "should I buy 1 GNOT worth of GNS?", "buy 1 GNOT worth of GNS if it drops", "i want to buy 1 GNOT worth of GNS", `send 1 GNOT to ${to}\nsend 9 GNOT to ${to}`,
  ]) assert.equal(parseOrder(text), null, text);
});

test("the cap counts what was already spent and restarts after a period", () => {
  assert.equal(remainingOf(session, seconds), 6_000_000n);
  assert.equal(remainingOf(session, session.periodStart + 86_400 - 1), 0n);
  assert.equal(remainingOf({ ...session, expiresAt: seconds * 2 }, session.periodStart + 86_400), 10_000_000n);
  assert.equal(remainingOf({ ...session, used: 99_000_000n }, seconds), 0n);
});

test("orders outside the settings are refused", () => {
  assert.equal(refuse(send("6")), null);
  assert.match(refuse(send("6.1")), /over your AI limit/);
  assert.match(refuse(send("1"), { canSend: false }), /not allowed/);
  assert.match(refuse({ type: "buy", amount: "1", symbol: "GNS" }, { canBuy: false }), /not allowed/);
  assert.match(refuse(send("1"), {}, { expiresAt: seconds - 1 }), /ended/);
  assert.match(refuse(send("1"), { fromHour: 13, toHour: 20 }), /outside the hours/);
  assert.match(refuse({ ...send("1"), to: to.slice(0, -1) + "q" }), /typing mistake/);
  assert.ok(refuse(send("0")));
});

test("hours can run past midnight", () => {
  const at = (hour) => inHours({ fromHour: 22, toHour: 6 }, new Date(2026, 0, 1, hour));
  assert.deepEqual([at(21), at(22), at(3), at(6)], [false, true, true, false]);
});

test("the key only gets the apps it needs", () => {
  assert.deepEqual(pathsFor({ canBuy: false, canSend: true }), ["bank/send"]);
  assert.ok(pathsFor({ canBuy: true, canSend: true }).every((p) => p !== "*"));
});

test("any real warning stops the AI", () => {
  const report = (level, title) => ({ level, blocked: false, findings: [{ level, title }] });
  assert.equal(safeForAi(report("review", "The fee is high for this amount")), true);
  assert.equal(safeForAi(report("review", "You are going to lose money")), false);
  assert.equal(safeForAi(report("high", "The fee is high for this amount")), false);
  assert.equal(safeForAi({ level: "low", blocked: true, findings: [] }), false);
});

test("a connected site cannot ask for an AI key", () => {
  for (const type of ["/auth.m_create_session", "/auth.m_revoke_session"]) {
    assert.throws(() => normalizeMessage({ type, value: { creator: to } }, to), /UNSUPPORTED_MESSAGE/);
  }
});

test("a refused order falls back to the approval screen", async () => {
  const reply = await answerLocally("swap 2 GNOT to GNS", { spend: async () => ({ done: false, reason: "Over the limit." }) });
  assert.match(reply.text, /^Over the limit\./);
  assert.equal(reply.actions[0].type, "OPEN_SWAP");
  assert.deepEqual(parseIntent("Sell 5 GNS"), { type: "sell", part: "5", token: "GNS", to: "GNOT" });
});
