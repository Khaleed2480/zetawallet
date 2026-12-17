import { getHoldings, getPrices } from "./tokens.js";

// What is held today, valued at earlier market prices. It is not the account's real past balance.
export async function getPortfolioSeries(network, address) {
  const empty = { "7D": [], "30D": [] };
  if (!network.isMainnet) return empty;
  const [held, prices] = await Promise.all([getHoldings(network, address), getPrices(network)]);
  const valueAt = (when) => {
    let total = 0;
    for (const token of held.filter((t) => t.price != null)) {
      const price = when === "now" ? token.price : prices[token.key]?.past[when];
      if (!price) return null;
      total += price * token.balance;
    }
    return total;
  };
  const series = (points) =>
    points.map(([label, when, hoursAgo]) => ({ label, hoursAgo, value: valueAt(when) })).filter((p) => p.value !== null);
  return {
    "7D": series([["7 days ago", "7d", 168], ["1 day ago", "1d", 24], ["1 hour ago", "1h", 1], ["Now", "now", 0]]),
    "30D": series([["30 days ago", "30d", 720], ["7 days ago", "7d", 168], ["1 day ago", "1d", 24], ["Now", "now", 0]]),
  };
}
