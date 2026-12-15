// Exact conversions between token units and decimal text. No floating point is used.
export function toUnits(text, decimals = 6) {
  const clean = String(text ?? "").trim();
  if (!/^\d+(\.\d*)?$|^\.\d+$/.test(clean)) return null;
  const [whole, fraction = ""] = clean.split(".");
  if (fraction.replace(/0+$/, "").length > decimals) return null;
  return BigInt((whole || "0") + fraction.slice(0, decimals).padEnd(decimals, "0"));
}

export function fromUnits(units, decimals = 6) {
  const value = BigInt(units);
  const digits = (value < 0n ? -value : value).toString().padStart(decimals + 1, "0");
  const whole = digits.slice(0, digits.length - decimals);
  const fraction = digits.slice(digits.length - decimals).replace(/0+$/, "");
  return `${value < 0n ? "-" : ""}${whole}${fraction ? `.${fraction}` : ""}`;
}

// Reads a coin string such as "100ugnot,5foo" into a list. Returns null when it is malformed.
export function parseCoins(text) {
  if (!text) return [];
  const coins = [];
  for (const part of String(text).split(",")) {
    const match = /^(\d+)([a-z/][a-zA-Z0-9/:._-]*)$/.exec(part.trim());
    if (!match) return null;
    coins.push({ amount: BigInt(match[1]), denom: match[2] });
  }
  return coins;
}

export const ugnotIn = (text) =>
  (parseCoins(text) ?? []).filter((c) => c.denom === "ugnot").reduce((sum, c) => sum + c.amount, 0n);
