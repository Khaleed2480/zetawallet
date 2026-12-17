import { NATIVE, quoteSwap } from "../gno/gnoswap.js";
import { fromUnits, toUnits } from "../gno/units.js";
import { FILLER, isIt } from "./buyWords.js";

const TOKEN = "gno\\.land/r/[\\w./-]*\\w|[a-z]\\w*";
const NUMBER = "(?:\\d+(?:\\.\\d+)?|\\.\\d+)";
const PART = `all|everything|half|${NUMBER}\\s*%|\\$\\s*${NUMBER}|${NUMBER}`;
const SELL = new RegExp(
  `^sell\\s+(?:(?<part>${PART})\\s*)?(?:worth\\s+)?(?:of\\s+)?(?:my\\s+|the\\s+)?` +
    `(?<token>(?!(?:to|for|into|back|now|please|if|when)\\b)(?:${TOKEN}))?(?:\\s+(?:tokens?|coins?))?(?:\\s+(?<all>all))?(?:\\s+(?:back|now))*` +
    `(?:\\s+(?:to|for|into)\\s+(?<to>${TOKEN}))?(?:\\s+(?:back|now|please))*\\s*[.!]?$`,
  "i"
);
// "Swap my GNS to GNOT" is a sale too.
const SWAP_BACK = new RegExp(`^(?:swap|convert|exchange|trade)(?!\\s+${NUMBER}\\s*gnots?\\b)(?=\\s.+\\s(?:to|for|into)\\s+gnot\\b)`, "i");

const START = new RegExp(`^${FILLER}`, "i");
// Polite openings. Enough to prepare a screen, but not for the AI to act alone.
const POLITE = /^(?:(?:can you|could you|i want to|i wanna|i'd like to|let'?s|just|go ahead and)\b[\s,.!]*)+/i;
export const withoutLead = (text) => text.trim().replace(START, "").replace(POLITE, "").replace(START, "");

// token is null when the words mean the last token in the chat. part is null when no amount was given.
export function parseSell(message, exactly = false) {
  const text = exactly ? message.trim().replace(START, "") : withoutLead(message);
  const found = SELL.exec(text.replace(SWAP_BACK, "sell"));
  if (!found) return null;
  const { part, token, all, to } = found.groups;
  return {
    type: "sell",
    part: all ? "all" : part?.toLowerCase().replace(/\s/g, "").replace("everything", "all") ?? null,
    token: !token || isIt(token) || /^(tokens?|coins?)$/i.test(token) ? null : token,
    to: to && !isIt(to) ? to : "GNOT",
  };
}

// How much to sell. With no amount, it is what was just bought, or else everything held.
export function unitsToSell({ part }, held, { decimals, bought, price }) {
  if (part === "half") return held / 2n;
  if (part?.endsWith("%")) return (held * BigInt(Math.round(Number(part.slice(0, -1)) * 100))) / 10_000n;
  if (part?.startsWith("$")) return price ? toUnits((Number(part.slice(1)) / price).toFixed(Math.min(decimals, 6)), decimals) : null;
  if (part && part !== "all") return toUnits(part, decimals);
  return !part && bought && bought < held ? bought : held;
}

// Works out exactly what would be sold, or says why it cannot be.
export async function planSale(intent, { network, address, last }) {
  const { getHoldings } = await import("../gno/tokens.js");
  const held = (await getHoldings(network, address)).filter((t) => t.key !== NATIVE);
  if (held.length === 0) return { problem: `You have no tokens to sell on ${network.name}.` };

  const same = (t, name) => t.key === name || t.symbol.toLowerCase() === name.toLowerCase();
  const matches = intent.token ? held.filter((t) => same(t, intent.token)) : last ? held.filter((t) => t.key === last.key) : held;
  if (matches.length === 0) return { problem: `You do not hold ${intent.token ?? last.symbol} on ${network.name}. You have ${held.map((t) => t.symbol).join(", ")}.` };
  if (matches.length > 1) {
    return { problem: "Which token do you want to sell? Type one of these.", followUps: matches.slice(0, 4).map((t) => `Sell ${intent.token ? t.key : t.symbol}`) };
  }

  const [token] = matches;
  const units = unitsToSell(intent, token.units, { decimals: token.decimals, price: token.price, bought: last?.key === token.key ? last.bought : null });
  if (!units || units <= 0n) return { problem: "That amount does not work. Try **Sell half** or **Sell all**." };
  if (units > token.units) return { problem: `You only have **${token.balanceText} ${token.symbol}**.`, followUps: [`Sell all my ${token.symbol}`] };

  const toGnot = /^u?gnot$/i.test(intent.to);
  const quote = toGnot ? await quoteSwap(network, token.key, NATIVE, units).catch(() => null) : null;
  return { token, units, toGnot, quote, amount: fromUnits(units, token.decimals), rest: fromUnits(token.units - units, token.decimals) };
}

// Prepares a sale for the user to approve.
export async function answerSell(intent, { network, address, last, aiMaySell }) {
  if (!address) return { text: "Create or import a wallet first, then I can help you sell." };
  const { problem, followUps, token, amount, quote, rest } = await planSale(intent, { network, address, last });
  if (problem) return { text: problem, followUps };
  const result = quote ? ` gets you about **${fromUnits(quote.received)} GNOT** right now, before fees` : ` for ${intent.to}`;
  return {
    text: `Selling **${amount} ${token.symbol}**${result}.${rest === "0" ? "" : ` You keep ${rest} ${token.symbol}.`}${aiMaySell ? "" : "\n\nPress **Sell** to approve it. To let me do it on my own next time, turn on **Sell tokens** in AI Spending."}`,
    actions: [
      { type: "OPEN_SWAP", label: `Sell ${token.symbol}`, from: token.key, to: intent.to, amount },
      ...(aiMaySell ? [] : [{ type: "OPEN_AI_SPENDING", label: "Let the AI sell" }]),
    ],
    token: { ...(last?.key === token.key ? last : null), key: token.key, symbol: token.symbol },
  };
}
