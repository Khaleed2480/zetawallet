import { api, USE_MOCK } from "@/services/api/client";
import { getNativeBalance, getChainName } from "@/services/wallet/walletProvider";

// TEMPORARY: public price endpoint, no key. Move behind the backend later.
async function getEthMarket() {
  try {
    const r = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd&include_24hr_change=true"
    );
    const j = await r.json();
    return { price: j.ethereum.usd, change: j.ethereum.usd_24h_change ?? 0 };
  } catch {
    return { price: 0, change: 0 };
  }
}

export async function getTokens(address) {
  if (!address) return [];
  if (!USE_MOCK) return api(`/wallet/${address}/tokens`);

  const [balance, market, network] = await Promise.all([
    getNativeBalance(address),
    getEthMarket(),
    getChainName(),
  ]);
  return [{ symbol: "ETH", name: "Ethereum", network, balance, price: market.price, change: market.change, color: "#627EEA" }];
}