import { test } from "node:test";
import assert from "node:assert/strict";
import { GNOT, logoOf } from "./tokens.js";

test("token pictures load only from the public token list", () => {
  assert.equal(logoOf(GNOT.logo), GNOT.logo);
  for (const bad of ["", null, "http://a.com/x.svg", "https://evil.com/x.svg", "https://raw.githubusercontent.com/onbloc/gno-token-resource/../../evil/x.svg", "https://raw.githubusercontent.com/onbloc/gno-token-resource.evil/x.svg"]) {
    assert.equal(logoOf(bad), null);
  }
});
