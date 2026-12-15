import { evaluate, getPackageMeta } from "./rpc.js";
import { listTokens } from "./tokens.js";
import { WUGNOT_KEY } from "./gnoswap.js";

const numberOr = (value) => (Number.isFinite(Number(value)) && value != null ? Number(value) : null);

async function market(network, key) {
  const res = await fetch(`${network.swapApi}/v1/tokens/${encodeURIComponent(key)}/prices`, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) return null;
  const d = (await res.json()).data;
  const price = numberOr(d?.usd);
  if (!price) return null;
  const before = numberOr(d.pricesBefore?.price1d);
  return {
    price,
    change: before ? ((price - before) / before) * 100 : null,
    marketCap: numberOr(d.marketCap),
    liquidity: numberOr(d.liquidity),
    volume: numberOr(d.volumeUsd24h),
  };
}

// Finds listed tokens by full key, by app path, or by symbol. A symbol can match several.
export async function findTokens(network, { key, path, symbol }) {
  const tokens = (await listTokens(network)).filter((t) => t.key !== WUGNOT_KEY);
  if (key) return tokens.filter((t) => t.key === key);
  if (path) return tokens.filter((t) => t.key.slice(0, t.key.lastIndexOf(".")) === path);
  return tokens.filter((t) => t.symbol.toLowerCase() === symbol.toLowerCase());
}

// Everything worth knowing before buying. Facts that cannot be read stay null.
export async function readToken(network, token) {
  const path = token.key.slice(0, token.key.lastIndexOf("."));
  const [info, meta, supply] = await Promise.all([
    market(network, token.key).catch(() => null),
    getPackageMeta(network, path).catch(() => null),
    evaluate(network, path, "TotalSupply()").then(([v]) => (/^\d+$/.test(v) ? BigInt(v) : null), () => null),
  ]);
  return { ...token, path, ...info, supply, creator: meta?.creator ?? null };
}

const money = (value) =>
  value == null ? "Unknown" : value >= 1 ? `$${Math.round(value).toLocaleString("en-US")}` : `$${Number(value.toPrecision(3))}`;

// Under this, a small sale moves the price a lot.
export const THIN = 1000;

export function tokenRows(t) {
  return [
    { label: "Price", value: t.price ? `$${Number(t.price.toPrecision(4))}` : "Unknown" },
    { label: "Last 24 hours", value: t.change == null ? "Unknown" : `${t.change >= 0 ? "+" : ""}${t.change.toFixed(2)}%` },
    { label: "Money in pools", value: money(t.liquidity) },
    { label: "Traded in 24 hours", value: money(t.volume) },
    { label: "Market value", value: money(t.marketCap) },
    { label: "Path", value: t.key },
  ];
}

export function tokenWarning(t, sameName = 1) {
  const notes = [];
  if (sameName > 1) notes.push(`${sameName} tokens use the name ${t.symbol}. Check the path before you buy.`);
  if (t.liquidity == null) notes.push("I could not read how much money is in its pools.");
  else if (t.liquidity < THIN) notes.push("Very little money is in its pools, so it may be hard to sell.");
  return notes.join(" ");
}
