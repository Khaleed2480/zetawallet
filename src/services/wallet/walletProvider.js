import { networks } from "@/data/mock/wallet"; // static network list, not account data

export const isDemo = false;

export const hasProvider = () => typeof window !== "undefined" && !!window.ethereum;

const CHAINS = { "0x1": "Ethereum", "0xa4b1": "Arbitrum", "0x2105": "Base" };

export async function getNetworks() {
  return networks;
}

// Reads an already-approved account without opening a prompt.
export async function restore() {
  if (!hasProvider()) return null;
  const accounts = await window.ethereum.request({ method: "eth_accounts" });
  return accounts[0] ? { address: accounts[0], name: "Connected wallet" } : null;
}

// Opens the wallet's own approval prompt.
export async function connect() {
  if (!hasProvider()) throw new Error("NO_PROVIDER");
  const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
  if (!accounts[0]) throw new Error("REJECTED");
  return { address: accounts[0], name: "Connected wallet" };
}

export async function disconnect() {}

export function onAccountsChanged(cb) {
  if (!hasProvider()) return () => {};
  window.ethereum.on?.("accountsChanged", cb);
  return () => window.ethereum.removeListener?.("accountsChanged", cb);
}

export async function getChainName() {
  const id = await window.ethereum.request({ method: "eth_chainId" });
  return CHAINS[id] ?? "Unsupported network";
}

export async function getNativeBalance(address) {
  const hex = await window.ethereum.request({ method: "eth_getBalance", params: [address, "latest"] });
  return Number(BigInt(hex)) / 1e18;
}

// Estimated fee in ETH for a plain transfer (21000 gas at the current gas price).
export async function estimateFee() {
  const provider = await getProvider();
  const hex = await provider.request({ method: "eth_gasPrice" });
  return Number(BigInt(hex) * 21000n) / 1e18;
}

// Hands a native-coin transfer to the wallet. The WALLET asks the user to approve and sign.
// Returns the transaction hash once the user approves.
export async function sendNative(from, to, amountEth) {
  const provider = await getProvider();
  const wei = BigInt(Math.round(amountEth * 1e9)) * 1000000000n;
  return provider.request({
    method: "eth_sendTransaction",
    params: [{ from, to, value: "0x" + wei.toString(16) }],
  });
}

// Builds approve(spender, 0) for an ERC-20 token and hands it to the wallet.
// The WALLET asks the user to approve and sign. Returns the tx hash.
export async function sendRevoke(from, tokenContract, spender) {
  const provider = await getProvider();
  const data =
    "0x095ea7b3" +
    spender.toLowerCase().replace("0x", "").padStart(64, "0") +
    "0".repeat(64);
  return provider.request({
    method: "eth_sendTransaction",
    params: [{ from, to: tokenContract, data }],
  });
}