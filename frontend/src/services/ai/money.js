import { getGnotBalance } from "../gno/rpc.js";
import { getPrices } from "../gno/tokens.js";
import { fromUnits, toUnits } from "../gno/units.js";

// Turns dollars into GNOT at the live price. Orders already in GNOT pass through.
export async function inGnot(order, network) {
  if (!order.usd) return order;
  const rate = (await getPrices(network)).ugnot?.usd;
  if (!rate) return { ...order, problem: "I could not read the GNOT price, so I cannot work out that amount in dollars." };
  const amount = fromUnits(BigInt(Math.floor((Number(order.usd) / rate) * 10_000)), 4);
  return amount === "0" ? { ...order, problem: "That amount is too small." } : { ...order, amount };
}

export const moneyText = ({ amount, usd }) => (usd ? `$${usd} (${amount} GNOT)` : `${amount} GNOT`);

// Says plainly when the wallet does not hold enough. Returns null when it does.
export async function shortOf(order, { network, address }) {
  const balance = await getGnotBalance(network, address);
  return toUnits(order.amount) < balance ? null : `You have **${fromUnits(balance)} GNOT**. This needs **${moneyText(order)}** plus fees.`;
}
