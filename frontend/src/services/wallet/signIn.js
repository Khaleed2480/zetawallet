import { encodeCharacterSet, sortedJsonStringify, stringToUTF8 } from "@gnolang/tm2-js-client";

const base64 = (bytes) => btoa(String.fromCharCode(...bytes));

// The Gno.land format for signing in to a site. No node accepts this type, so it can never move funds.
export function signInDocument({ chainId, signer, data, origin, purpose }) {
  return {
    chain_id: chainId,
    account_number: "0",
    sequence: "0",
    fee: { amount: [], gas: "0" },
    msgs: [{ type: "sign/MsgSignData", value: { signer, data, origin, purpose } }],
    memo: "",
  };
}

export async function signIn(wallet, content) {
  const doc = signInDocument(content);
  const signer = wallet.getSigner();
  const signature = await signer.signData(stringToUTF8(encodeCharacterSet(sortedJsonStringify(doc))));
  return {
    signed: doc,
    signature: { pubKey: { typeUrl: "/tm.PubKeySecp256k1", value: base64(await signer.getPublicKey()) }, signature: base64(signature) },
  };
}
