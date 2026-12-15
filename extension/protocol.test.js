import { test } from "node:test";
import assert from "node:assert/strict";
import { respond, route } from "./public/protocol.js";

const origin = "https://game.example";
const state = { address: "g1me", chainId: "onyx-1", known: ["onyx-1", "gnoland-1"] };
const ask = (method, params = [], over = {}) => route({ method, params, state, sites: { [origin]: { address: "g1me" } }, origin, locked: false, ...over });
const tx = (over = {}) => [{ messages: [{ type: "/vm.m_call", value: {} }], ...over }];

test("answers follow the shared format", () => {
  assert.deepEqual(respond("NOT_CONNECTED"), { code: 1000, status: "failure", type: "NOT_CONNECTED", message: "This site is not connected to the wallet.", data: {} });
  assert.equal(respond("GET_ACCOUNT").status, "success");
});

test("a site that is not connected learns nothing", () => {
  for (const method of ["GetAccount", "GetNetwork", "DoContract", "SwitchNetwork"]) {
    assert.equal(ask(method, tx(), { sites: {} }).answer.type, "NOT_CONNECTED");
  }
  assert.equal(ask("GetAccount", [], { sites: { [origin]: { address: "g1old" } } }).answer.type, "NOT_CONNECTED");
  assert.equal(ask("GetAccount", [], { origin: "https://other.example" }).answer.type, "NOT_CONNECTED");
});

test("connecting, switching and transactions always ask the user", () => {
  assert.equal(ask("AddEstablish", ["Game"], { sites: {} }).ask, "connect");
  assert.equal(ask("SwitchNetwork", ["gnoland-1"]).ask, "switch");
  assert.equal(ask("DoContract", tx()).ask, "transaction");
});

test("bad or unsupported requests are refused", () => {
  assert.equal(ask("DoContract", [{}]).answer.type, "INVALID_FORMAT");
  assert.equal(ask("DoContract", tx({ networkInfo: { chainId: "gnoland-1" } })).answer.type, "UNADDED_NETWORK");
  assert.equal(ask("SwitchNetwork", ["evil-1"]).answer.type, "UNADDED_NETWORK");
  assert.equal(ask("SignTx", tx()).answer.type, "UNSUPPORTED_TYPE");
  assert.equal(ask("GetAccount", [], { locked: true }).answer.type, "WALLET_LOCKED");
});
