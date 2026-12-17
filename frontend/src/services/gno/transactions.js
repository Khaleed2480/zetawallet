import { WUGNOT_KEY } from "./gnoswap.js";
import { getHistory } from "./indexer.js";
import { listTokens } from "./tokens.js";
import { fromUnits, parseCoins } from "./units.js";

function ago(iso) {
  if (!iso) return "Time unknown";
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  const text = (n, unit) => `${Math.floor(n)} ${unit}${Math.floor(n) === 1 ? "" : "s"} ago`;
  if (s < 60) return "Just now";
  if (s < 3600) return text(s / 60, "min");
  if (s < 86400) return text(s / 3600, "hour");
  return text(s / 86400, "day");
}

const coinText = (text) =>
  (parseCoins(text) ?? []).map((c) => (c.denom === "ugnot" ? `${fromUnits(c.amount)} GNOT` : `${c.amount} ${c.denom}`)).join(", ");

const appName = (path) => path.split("/").filter((part) => !/^v\d+$/.test(part)).at(-1);

// Writes a raw token amount with its symbol, or only the symbol when the decimals are unknown.
function amountOf(tokens, key, units) {
  if (key === WUGNOT_KEY || key === "ugnot") return { symbol: "GNOT", text: `${fromUnits(units)} GNOT` };
  const token = tokens.find((t) => t.key === key);
  const symbol = token?.symbol ?? key.split(".").at(-1);
  return { symbol, text: token ? `${fromUnits(units, token.decimals)} ${symbol}` : symbol };
}

// What a GnoSwap order paid, and the least it accepted in return.
export function swapFacts({ func, args = [] }, tokens) {
  const [input, output, amount, , , minimum] = args ?? [];
  if (func !== "ExactInSwapRoute" || !input || !output || !/^\d+$/.test(amount) || !/^\d+$/.test(minimum)) return null;
  return { paid: amountOf(tokens, input, amount), got: amountOf(tokens, output, minimum) };
}

function tokenTransfer({ func, args, pkg_path: path }, tokens) {
  const token = func === "Transfer" && tokens.find((t) => t.key.startsWith(`${path}.`));
  if (!token) return null;
  const [to, units] = (args ?? []).slice(-2);
  return /^\d+$/.test(units ?? "") ? { to, text: amountOf(tokens, token.key, units).text } : null;
}

export function describe(value, me, tokens = []) {
  if (value.amount !== undefined) {
    const sent = value.from_address === me;
    const amount = coinText(value.amount);
    return { type: sent ? "send" : "receive", title: `${sent ? "Sent" : "Received"} ${amount}`, amount, from: value.from_address, to: value.to_address, contract: "Coin transfer" };
  }
  if (value.package) {
    return { type: "contract", title: `Published ${appName(value.package.path)}`, amount: "None", from: me, to: null, contract: value.package.path, published: true };
  }
  const moved = tokenTransfer(value, tokens);
  if (moved) return { type: "send", title: `Sent ${moved.text}`, amount: moved.text, from: me, to: moved.to, contract: value.pkg_path };
  const isSwap = /swap/i.test(value.func ?? "");
  const swap = isSwap ? swapFacts(value, tokens) : null;
  return {
    type: isSwap ? "swap" : "contract",
    title: swap ? `Swapped ${swap.paid.text} for ${swap.got.symbol}` : isSwap ? `Swapped on ${appName(value.pkg_path)}` : `${value.func} on ${appName(value.pkg_path)}`,
    amount: swap?.paid.text ?? (coinText(value.send) || "None"),
    swap,
    from: me,
    to: null,
    contract: value.pkg_path,
  };
}

export async function getTransactions(network, address) {
  const me = address.toLowerCase();
  const [history, tokens] = await Promise.all([getHistory(network, me), listTokens(network).catch(() => [])]);
  return history.map((tx) => {
    const mine = tx.messages
      .map((m) => m.value)
      .filter((v) => [v.from_address, v.to_address, v.caller, v.creator].includes(me))
      .map((v) => describe(v, me, tokens));
    const main = mine.find((m) => m.type === "swap") ?? mine[0];
    const paid = mine.some((m) => m.type !== "receive");
    return {
      ...main,
      id: tx.hash,
      hash: tx.hash,
      network: network.name,
      chainId: network.id,
      at: tx.time,
      time: ago(tx.time),
      status: tx.success ? "success" : "failed",
      fee: paid && tx.gas_fee ? `${fromUnits(tx.gas_fee.amount)} GNOT` : "None",
    };
  });
}

// Failed transactions this account paid for. A failure can still cost a fee.
export const alertsFrom = (history) =>
  history
    .filter((tx) => tx.status === "failed" && tx.type !== "receive")
    .map((tx) => ({
      id: tx.hash,
      hash: tx.hash,
      chainId: tx.chainId,
      level: "review",
      title: `Failed: ${tx.title}`,
      detail: `${tx.time}. It did not go through, and a fee of ${tx.fee} was offered.`,
      action: { label: "View transactions", to: "/app/transactions" },
    }));
