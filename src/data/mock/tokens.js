// DEMO DATA ONLY
export const tokens = [
  { symbol: "ETH",  name: "Ethereum",      network: "Ethereum", price: 3180.4,  balance: 2.845, change: 2.41,  color: "#627EEA" },
  { symbol: "WBTC", name: "Wrapped Bitcoin", network: "Ethereum", price: 92450,  balance: 0.082, change: 1.35,  color: "#F7931A" },
  { symbol: "USDC", name: "USD Coin",      network: "Ethereum", price: 1,       balance: 4820.5, change: 0.01, color: "#2775CA" },
  { symbol: "GNOT", name: "Gno.land Token", network: "Gno.land", price: 1.62,   balance: 1850,  change: 5.84,  color: "#F97316" },
  { symbol: "ARB",  name: "Arbitrum",      network: "Arbitrum", price: 0.94,    balance: 1420,  change: -1.18, color: "#28A0F0" },
];

export const tokenValue = (t) => t.price * t.balance;
export const portfolioTotal = tokens.reduce((sum, t) => sum + tokenValue(t), 0);