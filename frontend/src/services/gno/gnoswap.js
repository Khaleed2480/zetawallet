import { evaluate, quote } from "./rpc.js";
import { callMessage, tokenCall } from "./messages.js";
import { getPools } from "./tokens.js";

export const WUGNOT = "gno.land/r/gnoland/wugnot";
export const WUGNOT_KEY = `${WUGNOT}.wugnot`;
export const ROUTER = "gno.land/r/gnoswap/router";
export const ROUTER_ADDRESS = "g1vc883gshu5z7ytk5cdynhc8c2dh67pdp4cszkp";
export const NATIVE = "ugnot";

const onChain = (key) => (key === NATIVE ? WUGNOT_KEY : key);

// Every path of one or two pools between two tokens, deepest pools first.
export function findRoutes(pools, from, to) {
  const other = (pool, key) => (pool.a.key === key ? pool.b.key : pool.b.key === key ? pool.a.key : null);
  const routes = [];
  for (const first of pools) {
    const middle = other(first, from);
    if (!middle) continue;
    if (middle === to) {
      routes.push(`${from}:${to}:${first.fee}`);
      continue;
    }
    for (const second of pools) {
      if (second !== first && other(second, middle) === to) {
        routes.push(`${from}:${middle}:${first.fee}*POOL*${middle}:${to}:${second.fee}`);
      }
    }
  }
  return routes.slice(0, 8);
}

// Asks the GnoSwap router for a price on each route and keeps the best one.
export async function quoteSwap(network, from, to, amount) {
  const [input, output] = [onChain(from), onChain(to)];
  if (input === output) throw new Error("SAME_TOKEN");
  const routes = findRoutes(await getPools(network), input, output);
  const quotes = await Promise.all(
    routes.map(async (route) => {
      try {
        const args = [input, output, amount, "EXACT_IN", route, "100", "1"].map(quote).join(",");
        const [, received] = await evaluate(network, ROUTER, `DrySwapRoute(${args})`);
        return { route, received: BigInt(received ?? 0) };
      } catch {
        return null;
      }
    })
  );
  const best = quotes.filter((q) => q && q.received > 0n).sort((a, b) => (b.received > a.received ? 1 : -1))[0];
  if (!best) throw new Error("NO_ROUTE");
  return best;
}

// Builds the full swap as one transaction, approving only the exact amount.
export function swapMessages({ address, from, to, amount, route, minimum, deadline }) {
  const [input, output] = [onChain(from), onChain(to)];
  const messages = [];
  if (from === NATIVE) messages.push(callMessage(address, WUGNOT, "Deposit", [], `${amount}ugnot`));
  messages.push(tokenCall(address, input, "Approve", [ROUTER_ADDRESS, amount]));
  messages.push(callMessage(address, ROUTER, "ExactInSwapRoute", [input, output, amount, route, "100", minimum, deadline, ""]));
  if (to === NATIVE) messages.push(callMessage(address, WUGNOT, "Withdraw", [minimum]));
  return messages;
}
