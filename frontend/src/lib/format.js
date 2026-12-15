export const shortAddress = (a) => `${a.slice(0, 6)}…${a.slice(-4)}`;

export const usd = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

export const num = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 4 });

export const pct = (n) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;