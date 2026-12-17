import { evaluate, getGnotBalance, quote } from "./rpc.js";
import { fromUnits } from "./units.js";

const COMMON = "gno.land/r/gnoswap/common";
const TTL = 30_000;
const cache = new Map();

async function remember(key, load) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.value;
  const value = load();
  cache.set(key, { value, at: Date.now() });
  value.catch(() => cache.delete(key));
  return value;
}

export const clearTokenCache = () => cache.clear();

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`HTTP_${res.status}`);
  return (await res.json()).data ?? [];
}

// Pictures load only from the public list GnoSwap uses, so a token cannot point the wallet at its own server.
const LOGOS = "https://raw.githubusercontent.com/onbloc/gno-token-resource/";
export const logoOf = (url) => (typeof url === "string" && url.startsWith(LOGOS) && !/\.\.|[?#%\\]/.test(url) ? url : null);

const tokenOf = (t) => ({
  key: String(t.path),
  symbol: String(t.symbol).slice(0, 12),
  name: String(t.name).slice(0, 40),
  decimals: Number.isInteger(t.decimals) ? t.decimals : 6,
  logo: logoOf(t.logoURI),
});

// Live GnoSwap pools that hold liquidity.
export const getPools = (network) =>
  remember(`pools:${network.id}`, async () =>
    (await getJson(`${network.swapApi}/v1/pools`))
      .filter((p) => /^\d+$/.test(p.fee) && p.liquidity !== "0")
      .map((p) => ({ a: tokenOf(p.tokenA), b: tokenOf(p.tokenB), fee: Number(p.fee), tvl: Number(p.tvl) || 0 }))
      .sort((x, y) => y.tvl - x.tvl)
  );

// USD prices keyed by token. Returns an empty object when prices are unavailable.
export const getPrices = (network) =>
  remember(`prices:${network.id}`, async () => {
    const prices = {};
    for (const p of await getJson(`${network.swapApi}/v1/tokens/prices`)) {
      const usd = Number(p.usd);
      const past = (name) => Number(p.pricesBefore?.[name]) || null;
      const before = past("price1d");
      if (usd > 0) {
        prices[p.path] = {
          usd,
          pool: Number(p.liquidity) || 0,
          change: before ? ((usd - before) / before) * 100 : null,
          past: { "1h": past("price1h"), "1d": before, "7d": past("price7d"), "30d": past("price30d") },
        };
      }
    }
    return prices;
  }).catch(() => ({}));

const palette = ["#F97316", "#2DD4BF", "#F5C451", "#7DB7FF", "#E58FB8", "#9ADE7B"];
export const GNOT = { key: "ugnot", symbol: "GNOT", name: "Gno.land", decimals: 6, color: palette[0], logo: `${LOGOS}refs/heads/main/gno-native/images/ugnot.svg` };

// Every token with a GnoSwap pool. Each keeps the same color on every screen.
export async function listTokens(network) {
  const tokens = new Map();
  for (const pool of await getPools(network)) {
    tokens.set(pool.a.key, pool.a);
    tokens.set(pool.b.key, pool.b);
  }
  return [...tokens.values()].map((token, i) => ({ ...token, color: palette[(i + 1) % palette.length] }));
}

export async function getTokenBalance(network, key, address) {
  const [value] = await evaluate(network, COMMON, `BalanceOf(${quote(key)}, address(${quote(address)}))`);
  return BigInt(value ?? 0);
}

// GNOT plus every listed token this account holds. Token reads that fail are skipped.
export async function getHoldings(network, address) {
  const [gnot, tokens, prices] = await Promise.all([
    getGnotBalance(network, address),
    listTokens(network).catch(() => []),
    network.isMainnet ? getPrices(network) : {},
  ]);
  const row = (token, units, price) => ({
    symbol: token.symbol,
    name: token.name,
    key: token.key,
    network: network.name,
    contract: token.key === "ugnot" ? null : token.key,
    units,
    balance: Number(fromUnits(units, token.decimals)),
    balanceText: fromUnits(units, token.decimals),
    decimals: token.decimals,
    price: price?.usd ?? null,
    change: price?.change ?? null,
    color: token.color,
    logo: token.logo,
    balanceState: "current",
  });
  const held = await Promise.all(
    tokens.map((t) => getTokenBalance(network, t.key, address).then((units) => ({ t, units }), () => null))
  );
  return [
    row(GNOT, gnot, prices.ugnot),
    ...held.filter((h) => h && h.units > 0n).map((h) => row(h.t, h.units, prices[h.t.key])),
  ];
}
