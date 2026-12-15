import { test } from "node:test";
import assert from "node:assert/strict";
import { parseLink } from "./links.js";
import { appCall, imageFrom, inputProblem, kindOf, readFunctions } from "./apps.js";
import { parseOrder } from "../ai/spending.js";
import { answerLocally, parseIntent } from "../ai/intents.js";

const address = "g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5";
const realm = "interface {IsUserCall func() bool}";

test("pasted links are understood", () => {
  assert.deepEqual(parseLink("gno.land/r/gnoswap/gns.GNS"), { kind: "token", path: "gno.land/r/gnoswap/gns", symbol: "GNS", key: "gno.land/r/gnoswap/gns.GNS", network: null });
  assert.equal(parseLink("https://gnoswap.io/token?path=gno.land%2Fr%2Fgnoswap%2Fgns.GNS").key, "gno.land/r/gnoswap/gns.GNS");
  assert.deepEqual(parseLink("https://onyx.testnets.gno.land/r/demo/shop$help&func=Buy&id=7&note=a%20b&.send=5ugnot"), {
    kind: "app", path: "gno.land/r/demo/shop", network: "onyx-1", call: { func: "Buy", send: "5ugnot", args: { id: "7", note: "a b" } },
  });
  assert.equal(parseLink("https://gno.land/r/demo/cats:12").id, "12");
  assert.equal(parseLink("https://gno.land/r/demo/cats").network, "gnoland-1");
  assert.equal(parseLink("gno.land/r/nym-well001/well").path, "gno.land/r/nym-well001/well");
  assert.equal(parseLink(address).kind, "address");
});

test("other text and other sites are not links", () => {
  for (const text of ["hello", "GNS", "is gno.land/r/demo/x safe?", "https://evil.example/gno.land/r/demo/x", "https://gno.land.evil.example/r/demo/x", "https://gno.land", ""]) assert.equal(parseLink(text), null, text);
});

test("only functions a person can fill in become buttons", () => {
  const signatures = [
    { FuncName: "Name", Params: null },
    { FuncName: "Buy", Params: [{ Name: "cur", Type: realm }, { Name: "to", Type: ".uverse.address" }] },
    { FuncName: "Run", Params: [{ Name: "cur", Type: realm }, { Name: "f", Type: "func()" }] },
  ];
  assert.deepEqual(readFunctions(signatures), { actions: [{ name: "Buy", inputs: [{ name: "to", type: "address" }] }], hidden: 1 });
  assert.equal(kindOf([{ FuncName: "OwnerOf" }, { FuncName: "TokenURI" }]), "nft");
});

test("a button builds exactly one call", () => {
  const action = { name: "Buy", inputs: [{ name: "id", type: "string" }] };
  const { value } = appCall(address, "gno.land/r/demo/shop", action, { id: "7" }, "1.5");
  assert.deepEqual([value.func, value.args, value.send, value.caller], ["Buy", ["7"], "1500000ugnot", address]);
  assert.equal(appCall(address, "gno.land/r/demo/shop", action, { id: "7" }, "abc"), null);
  assert.equal(inputProblem({ type: "uint64" }, "-1"), "Enter a whole number.");
  assert.equal(imageFrom("javascript:alert(1)"), null);
});

test("buy it means the token pasted last", async () => {
  assert.equal(parseOrder("buy it with 1 GNOT").symbol, "it");
  assert.equal(parseOrder("buy gno.land/r/gnoswap/gns.GNS with 1 gnot").symbol, "gno.land/r/gnoswap/gns.GNS");
  assert.equal(parseIntent("buy it with 2 GNOT").to, "it");
  const token = { key: "gno.land/r/gnoswap/gns.GNS", symbol: "GNS" };
  assert.equal((await answerLocally("buy it with 2 GNOT", { token })).actions[0].to, token.key);
  assert.equal(await answerLocally("buy it with 2 GNOT", {}), null);
});
