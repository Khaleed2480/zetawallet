import { test } from "node:test";
import assert from "node:assert/strict";
import { GnoWallet } from "@gnolang/gno-js-client";
import { signIn } from "./signIn.js";

// Public test phrase and expected results from the Gno.land sign data standard (gnolang/gno pull request 6322).
const phrase = "source bonus chronic canvas draft south burst lottery vacant surface solve popular case indicate oppose farm nothing bullet exhibit title speed wink action roast";
const known = [
  ["hello", "/MurcSWJpSzxdBDx+lwL4Ldo/n2J7NQ7vywYD1/qj7MSZ0Ms5QJ1E/xami0mU/EETYdC5BQDGJCUf/EhHJSAdw=="],
  ['Sign in to <gno.land> & "Gnoland"\npath: C:\\gno\nnonce: 9UQVko4o', "hcquZkFbTSN9W0whGiNUA5ZRBVbpkYa+BmEUN08dpvdo7atfbCagVaNCZvZ9595xmtuM3fCntIwg+aAGBvTXFw=="],
];

test("sign in messages match the official examples", async () => {
  const wallet = await GnoWallet.fromMnemonic(phrase);
  for (const [data, expected] of known) {
    const result = await signIn(wallet, { chainId: "gnoland-1", signer: await wallet.getAddress(), data, origin: "https://gno.land", purpose: "auth/SignIn" });
    assert.equal(result.signature.signature, expected);
  }
});
