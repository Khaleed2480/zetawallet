import { GnoWallet, secp256k1PubKeyToAny } from "@gnolang/gno-js-client";
import { getProvider } from "./rpc.js";
import { ugnotIn } from "./units.js";

// A limited key that may act for an account. Gno.land enforces its cap, its apps and its end date.
const LABEL = "zetora ai key";
const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");

export const newNonce = () => hex(crypto.getRandomValues(new Uint8Array(16)));

// Rebuilds the key from the unlocked wallet, so the key itself is never stored.
export async function aiWalletFor(wallet, network, nonce) {
  const secret = await wallet.getSigner().getPrivateKey();
  const key = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${LABEL} ${network.id} ${nonce}`));
  return GnoWallet.fromPrivateKey(new Uint8Array(bytes));
}

const publicKeyOf = async (wallet) => secp256k1PubKeyToAny(await wallet.getSigner().getPublicKey());

export async function createKeyMessage(creator, aiWallet, { cap, period, expiresAt, paths }) {
  return {
    type: "/auth.m_create_session",
    value: {
      creator,
      session_key: await publicKeyOf(aiWallet),
      expires_at: BigInt(expiresAt),
      allow_paths: paths,
      spend_limit: `${cap}ugnot`,
      spend_period: BigInt(period),
    },
  };
}

export const revokeKeyMessage = async (creator, aiWallet) => ({
  type: "/auth.m_revoke_session",
  value: { creator, session_key: await publicKeyOf(aiWallet) },
});

export function readSession(raw) {
  const base = raw.BaseSessionAccount;
  return {
    address: base.BaseAccount.address,
    accountNumber: String(base.BaseAccount.account_number ?? "0"),
    sequence: String(base.BaseAccount.sequence ?? "0"),
    expiresAt: Number(base.expires_at ?? 0),
    cap: ugnotIn(base.spend_limit),
    used: ugnotIn(base.spend_used),
    period: Number(base.spend_period ?? 0),
    periodStart: Number(base.spend_reset ?? 0),
    paths: raw.allow_paths ?? [],
  };
}

// Reads a key from the network. Returns null when it was removed or never added.
export async function getSession(network, master, address) {
  await getProvider(network);
  const res = await fetch(network.rpc, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "abci_query", params: [`auth/accounts/${master}/sessions`, "", "0", false] }),
    signal: AbortSignal.timeout(15_000),
  });
  const base = (await res.json()).result?.response?.ResponseBase;
  if (!res.ok || !base || base.Error) throw new Error("SESSION_UNREADABLE");
  const list = base.Data ? JSON.parse(atob(base.Data)) : null;
  return (list ?? []).map(readSession).find((s) => s.address === address) ?? null;
}

// What the key may still spend now. The cap starts again after each period.
export function remainingOf(session, now = Date.now() / 1000) {
  if (session.expiresAt && session.expiresAt <= now) return 0n;
  if (session.period && now >= session.periodStart + session.period) return session.cap;
  return session.cap > session.used ? session.cap - session.used : 0n;
}
