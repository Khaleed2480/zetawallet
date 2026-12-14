import { JSONRPCProvider } from "@gnolang/tm2-js-client";
import { getWallet } from "./keystore";

const RPC = "https://rpc.onyx.testnets.gno.land:443";

// Signs and broadcasts a native GNOT transfer with the unlocked wallet. Returns the tx hash.
// TESTNET ONLY. The key never leaves this device.
export async function sendGnot(to, amountGnot, feeGnot) {
  const wallet = getWallet();
  if (!wallet) throw new Error("LOCKED");

  wallet.connect(new JSONRPCProvider(RPC));

  const ugnot = Math.round(amountGnot * 1e6);
  const feeUgnot = Math.max(2000, Math.ceil((feeGnot ?? 0.002) * 1e6 * 2)); // 2x the baseline as headroom

  return wallet.transferFunds(to, new Map([["ugnot", ugnot]]), {
    gasWanted: 2000000n,
    gasFee: `${feeUgnot}ugnot`,
  });
}