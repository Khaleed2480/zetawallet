import { NATIVE, quoteSwap, swapMessages } from "../gno/gnoswap.js";
import { sendMessage } from "../gno/messages.js";
import { findTokens } from "../gno/tokenInfo.js";
import { parseLink } from "../gno/links.js";
import { toUnits } from "../gno/units.js";

const SLIPPAGE = 100n; // 1 percent, in hundredths of a percent

// Turns an allowed order into exact transaction steps.
export async function callsFor(order, { network, address }) {
  const amount = toUnits(order.amount);
  if (order.type === "send") {
    return { messages: [sendMessage(address, order.to, amount)], summary: `Sent ${order.amount} GNOT to ${order.to}` };
  }

  // Anyone can list a token under a famous name, so a shared name is never guessed.
  const matches = await findTokens(network, parseLink(order.symbol) ?? { symbol: order.symbol });
  if (matches.length === 0) return { problem: `I could not find ${order.symbol} on GnoSwap.` };
  if (matches.length > 1) return { problem: `More than one token is called ${matches[0].symbol}, so you need to pick the right one.` };

  const [token] = matches;
  try {
    const { route, received } = await quoteSwap(network, NATIVE, token.key, amount);
    const minimum = (received * (10_000n - SLIPPAGE)) / 10_000n;
    const deadline = Math.floor(Date.now() / 1000) + 300;
    return {
      messages: swapMessages({ address, from: NATIVE, to: token.key, amount, route, minimum, deadline }),
      summary: `Bought ${token.symbol} with ${order.amount} GNOT`,
    };
  } catch (error) {
    if (error.message === "NO_ROUTE") return { problem: `GnoSwap has no price for ${token.symbol} right now.` };
    throw error;
  }
}
