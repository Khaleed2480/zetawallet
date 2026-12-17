import { parseLink } from "../gno/links.js";
import { THIN, findTokens, readToken, tokenRows, tokenWarning } from "../gno/tokenInfo.js";

// Finds a token path or link inside a sentence such as "what is gno.land/r/demo/token.ABC?".
const INSIDE = /(?:https?:\/\/\S+|gno\.land\/r\/[\w./-]*\w)/i;

// Everything about one token, then a question that a bare amount can answer.
export async function describeToken(found, network) {
  const [token, same] = await Promise.all([readToken(network, found), findTokens(network, { symbol: found.symbol })]);
  const warning = tokenWarning(token, same.length);
  return {
    text: `This is **${token.symbol}**, ${token.name}.${warning ? ` ${warning}` : ""}\n\nHow much do you want to buy? Type an amount, such as **1 GNOT** or **$1**.`,
    card: { title: `${token.symbol} on ${network.name}`, rows: tokenRows(token) },
    actions: [
      { type: "OPEN_SWAP", label: `Buy ${token.symbol}`, from: "GNOT", to: token.key },
      { type: "OPEN_APP", label: "See details", link: token.key },
    ],
    token: { key: token.key, symbol: token.symbol },
    asks: { key: token.key },
  };
}

// Answers a pasted link, path or symbol the way a trading bot would: name first, then facts, then buttons.
// word = true also reads a single word, such as "GNS", as a token name.
export async function answerPaste(message, { network, lookup, word = false }) {
  const symbol = word && /^\$?([a-z]\w{1,11})$/i.exec(message.trim())?.[1];
  if (symbol) {
    const tokens = await findTokens(network, { symbol }).catch(() => []);
    if (tokens.length === 1) return describeToken(tokens[0], network);
    if (tokens.length > 1) return { text: `${tokens.length} tokens are called ${tokens[0].symbol}. Which one?`, followUps: tokens.slice(0, 4).map((t) => t.key) };
    return null;
  }

  const link = parseLink(message);
  if (!link) return null;
  if (link.kind === "address") {
    const reply = await lookup(link.address);
    return { ...reply, text: `That is a wallet or app address, not a token. On Gno.land a token has a path, such as gno.land/r/gnoswap/gns.GNS.\n\n${reply.text}` };
  }
  if (link.network && link.network !== network.id) {
    return { text: "That link is for the other Gno.land network. Open it and I will offer to switch.", actions: [{ type: "OPEN_APP", label: "Open it", link: message.trim() }] };
  }

  const tokens = link.call || link.id ? [] : await findTokens(network, link);
  if (tokens.length === 1) return describeToken(tokens[0], network);

  const reply = await lookup(link.path);
  const unlisted = link.symbol && tokens.length === 0 ? `**${link.symbol}** has no pool on GnoSwap, so it cannot be bought or sold there.\n\n` : "";
  return {
    ...reply,
    text: `${unlisted}${reply.text}`,
    actions: [{ type: "OPEN_APP", label: link.call ? `Open ${link.call.func}` : "Open this app", link: message.trim() }, ...(reply.actions ?? [])],
  };
}

// The same answer when the link sits inside a question.
export async function answerMention(message, options) {
  const link = INSIDE.exec(message)?.[0].replace(/[?.,!)]+$/, "");
  return link && link !== message.trim() ? answerPaste(link, options) : null;
}

const dollars = (value) => (value >= 1 ? `$${Math.round(value).toLocaleString("en-US")}` : "under $1");

// A small screener: every token with a pool, biggest pool first.
export async function answerTokens(network) {
  const [{ getPrices, listTokens }, { WUGNOT_KEY }] = await Promise.all([import("../gno/tokens.js"), import("../gno/gnoswap.js")]);
  const [tokens, prices] = await Promise.all([listTokens(network), getPrices(network)]);
  const list = tokens.filter((t) => t.key !== WUGNOT_KEY).map((t) => ({ ...t, pool: prices[t.key]?.pool ?? 0, usd: prices[t.key]?.usd })).sort((a, b) => b.pool - a.pool).slice(0, 10);
  if (list.length === 0) return { text: `No tokens can be traded on ${network.name} right now.` };
  const small = list.filter((t) => t.pool < THIN).map((t) => t.symbol);
  return {
    text: `These tokens can be traded on ${network.name} right now.${small.length ? ` Be careful with ${small.join(", ")}: little money is in the pool, so the price moves easily.` : ""}\n\nType a name to see its details.`,
    card: { title: "Price and money in pools", rows: list.map((t) => ({ label: t.symbol, value: `${t.usd ? `$${Number(t.usd.toPrecision(4))}` : "No price"}, ${dollars(t.pool)}` })) },
    followUps: list.slice(0, 4).map((t) => t.symbol),
  };
}
