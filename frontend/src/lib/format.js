export const shortAddress = (a) => `${a.slice(0, 6)}…${a.slice(-4)}`;

export const usd = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

// Small prices keep four useful digits, so $0.01017 does not become $0.01.
export const price = (n) => (n >= 1 ? usd(n) : `$${Number(n.toPrecision(4))}`);

export const num = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 4 });

export const pct = (n) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;