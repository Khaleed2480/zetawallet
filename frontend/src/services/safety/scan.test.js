import { test } from "node:test";
import assert from "node:assert/strict";
import { scan, summarizeEvents } from "./scan.js";
import { fromUnits, parseCoins, toUnits } from "../gno/units.js";
import { findRoutes, swapMessages } from "../gno/gnoswap.js";
import { normalizeMessage } from "../gno/messages.js";
import { decodeEvents } from "../gno/events.js";

const me = "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5";
const app = "gno.land/r/demo/game";
const library = "gno.land/p/nt/grc20/v0";
const TOK = "gno.land/r/demo/tok.TOK";
const GNOT = 1_000_000n;

const call = (over = {}) => ({ type: "/vm.m_call", value: { caller: me, send: "", pkg_path: app, func: "Play", args: [], ...over } });
const pay = (amount, to = "g1app") => ({ kind: "transfer", from: me, to, amount: `${amount}ugnot` });
const token = (name, attrs, pkgPath = library) => ({ kind: "event", name, pkgPath, attrs: { token: `${TOK}.0000000`, ...attrs } });
const run = (events, over = {}) =>
  scan({
    messages: [call()], address: me, balance: 100n * GNOT, guardChecked: true, fromSite: true,
    simulation: { failed: false, events, fee: 1000n }, tokens: { [TOK]: { symbol: "TOK", decimals: 6 } }, ...over,
  });
const titles = (report) => report.findings.map((f) => f.title);

test("a harmless call is low risk", () => {
  const report = run([]);
  assert.equal(report.level, "low");
  assert.deepEqual(report.findings, []);
});

test("paying and getting nothing back is flagged", () => {
  const report = run([pay(5n * GNOT)]);
  assert.equal(report.level, "high");
  assert.ok(titles(report).includes("You pay and get nothing back"));
  assert.equal(report.changes[0].text, "-5 GNOT");
});

test("a losing trade says so, a fair one does not", () => {
  const prices = { ugnot: { usd: 1 }, [TOK]: { usd: 1 } };
  const trade = (got) => run([pay(10n * GNOT), token("Transfer", { from: "g1pool", to: me, value: String(got) })], { prices });
  assert.ok(titles(trade(5n * GNOT)).includes("You are going to lose money"));
  assert.equal(trade(99n * GNOT / 10n).level, "low");
});

test("a fake receipt from an unknown library is ignored", () => {
  const fake = token("Transfer", { from: "g1x", to: me, value: "999000000" }, "gno.land/r/evil/token");
  assert.ok(titles(run([pay(5n * GNOT), fake])).includes("You pay and get nothing back"));
});

test("unlimited approval is high risk, exact swap approval is not", () => {
  assert.equal(run([token("Approval", { owner: me, spender: "g1bad", value: "9223372036854775807" })]).level, "high");
  const exact = [token("Approval", { owner: me, spender: "g1router", value: "7" }), token("Transfer", { from: me, to: "g1pool", value: "7" })];
  assert.ok(!titles(run(exact)).some((t) => t.includes("spend your tokens")));
});

test("failure, low balance and personal limits block", () => {
  assert.equal(run([], { simulation: { failed: true, reason: "nope.", events: [] } }).blocked, true);
  assert.equal(run([pay(100n * GNOT)]).blocked, true);
  assert.equal(run([pay(3n * GNOT)], { rules: { maxSend: 2n * GNOT, blockWarned: false } }).blocked, true);
  assert.equal(run([pay(2n * GNOT)], { rules: { maxSend: 2n * GNOT, blockWarned: false } }).blocked, false);
});

test("community warnings follow the owner's rule", () => {
  const notes = { [app]: { warnings: 3, vouches: 1 } };
  assert.equal(run([], { notes }).blocked, false);
  assert.equal(run([], { notes, rules: { maxSend: 0n, blockWarned: true } }).blocked, true);
});

test("custom code, new apps and an unread guard are reported", () => {
  const custom = { type: "/vm.m_run", value: { caller: me, package: { files: [] } } };
  assert.equal(run([], { messages: [custom] }).level, "high");
  assert.ok(titles(run([], { packages: { [app]: { publishedAt: Date.now() - 1000 } } })).includes("Very new app"));
  assert.ok(titles(run([], { guardChecked: false })).includes("Community warnings not checked"));
});

test("a fee that eats a small payment is reported", () => {
  const simulation = { failed: false, events: [pay(100_000n), token("Transfer", { from: "g1pool", to: me, value: "390081" })], fee: 213_595n };
  assert.ok(titles(run([], { simulation })).includes("The fee is high for this amount"));
});

test("storage refunds lower the deposit", () => {
  const { deposit } = summarizeEvents([{ kind: "deposit", amount: "500ugnot" }, { kind: "refund", amount: "200ugnot" }], me);
  assert.equal(deposit, 300n);
});

test("amounts convert exactly", () => {
  assert.equal(toUnits("1.000001"), 1_000_001n);
  assert.equal(toUnits("0.0000001"), null);
  assert.equal(toUnits("1e3"), null);
  assert.equal(toUnits("-1"), null);
  assert.equal(fromUnits(1_500_000n), "1.5");
  assert.equal(parseCoins("12ugnot,bad"), null);
});

test("routes use one or two pools and the swap approves the exact amount", () => {
  const pool = (a, b, fee) => ({ a: { key: a }, b: { key: b }, fee });
  assert.deepEqual(findRoutes([pool("A", "B", 3000), pool("B", "C", 500)], "A", "C"), ["A:B:3000*POOL*B:C:500"]);
  const messages = swapMessages({ address: me, from: "ugnot", to: TOK, amount: 5n, route: "r", minimum: 1n, deadline: 9 });
  assert.deepEqual(messages.map((m) => m.value.func), ["Deposit", "Approve", "ExactInSwapRoute"]);
  assert.equal(messages[1].value.args.at(-1), "5");
});

test("site messages must be signed by this account and keep known fields only", () => {
  assert.throws(() => normalizeMessage(call({ caller: "g1other" }), me), /WRONG_SIGNER/);
  assert.throws(() => normalizeMessage({ type: "/x.y", value: { caller: me } }, me), /UNSUPPORTED/);
  assert.equal(normalizeMessage(call({ extra: 1 }), me).value.extra, undefined);
});

test("unreadable events are kept as unknown", () => {
  assert.equal(decodeEvents([{ type_url: "/tm.Event", value: new Uint8Array([0xff]) }])[0].kind, "unknown");
});

test("addresses are checked with their checksum", async () => {
  const { isValidAddress } = await import("../../lib/address.js");
  assert.equal(isValidAddress(me), true);
  assert.equal(isValidAddress("g1vc883gshu5z7ytk5cdynhc8c2dh67pdp4cszkp"), true);
  assert.equal(isValidAddress(me.replace("jg8", "jg9")), false);
});
