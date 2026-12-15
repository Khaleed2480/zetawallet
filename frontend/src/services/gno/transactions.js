import { getHistory } from "./indexer.js";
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

function describe(value, me) {
  if (value.amount !== undefined) {
    const sent = value.from_address === me;
    const amount = coinText(value.amount);
    return { type: sent ? "send" : "receive", title: `${sent ? "Sent" : "Received"} ${amount}`, amount, from: value.from_address, to: value.to_address, contract: "Coin transfer" };
  }
  if (value.package) {
    return { type: "contract", title: `Published ${appName(value.package.path)}`, amount: "None", from: me, to: null, contract: value.package.path };
  }
  const swap = /swap/i.test(value.func ?? "");
  return {
    type: swap ? "swap" : "contract",
    title: swap ? `Swapped on ${appName(value.pkg_path)}` : `${value.func} on ${appName(value.pkg_path)}`,
    amount: coinText(value.send) || "None",
    from: me,
    to: null,
    contract: value.pkg_path,
  };
}

export async function getTransactions(network, address) {
  const me = address.toLowerCase();
  const history = await getHistory(network, me);
  return history.map((tx) => {
    const mine = tx.messages
      .map((m) => m.value)
      .filter((v) => [v.from_address, v.to_address, v.caller, v.creator].includes(me))
      .map((v) => describe(v, me));
    const main = mine.find((m) => m.type === "swap") ?? mine[0];
    const paid = mine.some((m) => m.type !== "receive");
    return {
      ...main,
      id: tx.hash,
      hash: tx.hash,
      network: network.name,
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
      level: "review",
      title: `Failed: ${tx.title}`,
      detail: `${tx.time}. It did not go through, and a fee of ${tx.fee} was offered.`,
      action: { label: "View transactions", to: "/app/transactions" },
    }));
