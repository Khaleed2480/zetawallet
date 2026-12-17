import { parseLink } from "../gno/links.js";
import { fromUnits } from "../gno/units.js";
import { answerAccount, parseAccount } from "./account.js";
import { answerExplain } from "./explain.js";
import { AMOUNT, isIt, parseBuy } from "./buyWords.js";
import { inGnot, moneyText, shortOf } from "./money.js";
import { answerSell, parseSell, withoutLead } from "./sell.js";
import { answerMention, answerPaste, answerTokens, describeToken } from "./paste.js";

// Understands clear wallet commands on the device, so they work without the AI service.
// It only prepares a screen. Nothing here can sign or send.
const ADDRESS = /\bg1[a-z0-9]{38}\b/;
// Short words in capitals that are topics, not tokens.
const TOPICS = /^(?:NFTS?|DEFI|DEX|GAS|TVL|APY|APR|AMM|LP|AI|KYC|USD|DAO)$/;
const APP = /\bgno\.land\/r\/[a-z0-9_./-]*[a-z0-9_]/;

export function parseIntent(message) {
  const text = message.trim();
  // First, because a transaction title can contain words such as "Sent 1 GNOT".
  const explain = /^(?:please )?(?:explain|describe|what (?:was|is|happened (?:in|with)))\s+(?:my|this|the)\s+(?:last |latest |recent |newest )?transaction\b[?.]*(?::\s*(.+))?$/i.exec(text);
  if (explain) return { type: "explain", title: explain[1] ?? "" };
  const order = parseBuy(text);
  // A path or "it" keeps its spelling. Symbols are shown in capitals.
  if (order) return { type: "swap", amount: order.amount, ...(order.usd && { usd: order.usd }), from: "GNOT", to: order.token.includes("/") || isIt(order.token) ? order.token : order.token.toUpperCase() };

  const clear = withoutLead(text);
  const sell = parseSell(text);
  if (sell) return sell;

  const swap =
    new RegExp(`\\b(?:swap|convert|exchange|trade)\\s+(${AMOUNT})\\s*([a-z]\\w*)\\s+(?:to|for|into)\\s+([a-z]\\w*)`, "i").exec(text);
  if (swap) return { type: "swap", amount: swap[1], from: swap[2].toUpperCase(), to: swap[3].toUpperCase() };

  const buy = /^buy\s+(?:me\s+)?(?:(\d+(?:\.\d+)?)\s*|some\s+)?(?:more\s+)?(gno\.land\/r\/[\w./-]*\w|[a-z]\w*)(?:\s+(?:tokens?|coins?|more|again|now|please))*[.!]?$/i.exec(clear);
  if (buy) return { type: "ask", symbol: buy[2], ...(buy[1] && { count: buy[1] }) };

  if (/^(?:show |list |see )?(?:me )?(?:all |the |top |trending |available |best )*(?:tokens|coins)[?.!]*$|\b(?:what|which) (?:tokens|coins) (?:can i|are|do you)\b|\bscreener\b/i.test(clear)) return { type: "tokens" };

  const price = /^(?:what(?:'s| is) the price of|price of|how much is|what is)\s+(gno\.land\/r\/[\w./-]*\w|\$?[a-z]\w*)(?:\s+(?:worth|price))?(?:\s+(?:now|right now|today))?[?.]*$/i.exec(clear) ?? /^(gno\.land\/r\/[\w./-]*\w|\$?[a-z]\w*)\s+price[?.]*$/i.exec(clear);
  if (price && (!/^what is/i.test(clear) || /worth|price/i.test(clear))) return { type: "price", token: price[1].replace("$", "") };

  const symbol = /^what(?:'s| is) \$?([A-Z][A-Z0-9]{2,9})[?.]*$/.exec(clear);
  if (symbol && !TOPICS.test(symbol[1])) return { type: "price", token: symbol[1] };

  const account = parseAccount(clear);
  if (account) return account;

  if (/^(?:hi|hello|hey|yo|gm|good (?:morning|afternoon|evening))\b[\s\w]{0,12}[!.]*$/i.test(text)) return { type: "hello" };
  if (/^(?:(?:nice|great|cool|thanks|thank you|thx|good job|perfect|awesome|ok|okay)\b[\s,!.]*)+$/i.test(text)) return { type: "thanks" };

  const limit = new RegExp(`\\b(?:limit|cap|never (?:send|spend) more than)\\b.*?(${AMOUNT})\\s*gnot`, "i").exec(text);
  if (limit) return { type: "limit", amount: limit[1] };

  const send = new RegExp(`\\b(?:send|transfer|pay)\\s+(${AMOUNT})\\s*([a-z]\\w*)?`, "i").exec(text);
  if (send) {
    const word = (send[2] ?? "").toUpperCase();
    return { type: "send", amount: send[1], token: !word || word === "TO" ? "GNOT" : word, to: ADDRESS.exec(text)?.[0] ?? "" };
  }

  if (/\b(my|wallet) (\w+ )?balance\b|\bwhat (tokens |coins )?do i (have|own|hold)\b|^(show )?my (tokens|coins|assets|portfolio)\b|\bhow much (gnot|money)?\s*do i have\b/i.test(text)) return { type: "balance" };

  const target = APP.exec(text)?.[0] ?? ADDRESS.exec(text)?.[0];
  if (target && /\b(safe|scam|trust|check|legit|risk|risky|warn|warning|warnings|know about)\b/i.test(text)) return { type: "check", target };
  return null;
}

export function describeLookup(info) {
  if (!info.exists) return "Nothing is published at that path on this network. Do not send it anything.";
  const parts = [];
  if (info.notes) {
    const { warnings, vouches } = info.notes;
    parts.push(warnings + vouches === 0 ? "Nobody has left a warning or a vouch about it on Zetora Guard." : `On Zetora Guard, ${warnings} warned about it and ${vouches} vouched for it.`);
  } else parts.push(info.level === "unrated" ? "Community ratings are not live on this network yet." : "I could not read community warnings on this network.");
  if (info.isApp && info.ageDays !== null) parts.push(`It was published ${info.ageDays < 1 ? "less than a day" : `${info.ageDays} days`} ago.`);
  parts.push("This is a signal, not proof that it is safe. I still check every transaction before you approve it.");
  return parts.join(" ");
}

const loose = (word) => isIt(word) || /^(more|again|tokens?|coins?)$/i.test(word);

// Reads "it" as the last token in the chat. Without one, it asks which token.
function named(intent, token) {
  if (["ask", "price"].includes(intent?.type) && loose(intent.symbol ?? intent.token)) {
    return token ? { ...intent, symbol: token.key, token: token.key } : { type: "tokens" };
  }
  if (intent?.type !== "swap" || !isIt(intent.to)) return intent;
  return token ? { ...intent, to: token.key, label: token.symbol } : { type: "tokens" };
}

function receiptFor({ outcome, summary, changes, deposit, fee, left, sold }, chainId) {
  const got = changes.find((c) => c.amount > 0n && c.key !== "ugnot");
  const rows = [
    ...changes.map((c) => ({ label: c.amount < 0n ? "Paid" : "Received, about", value: c.text })),
    ...(deposit > 0n ? [{ label: "Storage deposit", value: `${fromUnits(deposit)} GNOT` }] : []),
    { label: "Network fee", value: `${fromUnits(fee)} GNOT` },
  ];
  const actions = [{ type: "OPEN_TRANSACTIONS", label: "See transactions" }];
  if (outcome.status === "confirmed") {
    return {
      text: `Done. ${summary}.`,
      card: { title: sold ? "Sold by AI" : "Paid by AI", hash: outcome.hash, chainId, rows: [...rows, ...(sold ? [] : [{ label: "AI limit left", value: `${fromUnits(left > 0n ? left : 0n)} GNOT` }]), { label: "Transaction", value: outcome.hash }] },
      actions,
      ...(sold && { token: sold, followUps: ["Check my wallet balance", "Explain my latest transaction"] }),
      ...(got && !sold && { token: { key: got.key, symbol: got.text.split(" ").at(-1), bought: got.amount }, followUps: ["Sell it", "What is it worth?", "Check my wallet balance"] }),
    };
  }
  if (outcome.status === "failed") return { text: `It did not go through: ${outcome.reason} A small fee may still have been charged.`, actions };
  return { text: "I sent it but lost the answer. Check your transactions before you ask again, so you do not pay twice.", card: { title: "Not confirmed", hash: outcome.hash, chainId, rows: [{ label: "Transaction", value: outcome.hash }] }, actions };
}

// Returns a chat reply, or null when the message should go to the AI service.
// spend carries out clear orders when the user turned AI spending on.
export async function answerLocally(message, { network, address, spend, token, hash }) {
  const lookup = (target) => prepare({ type: "check", target }, { network, address });
  const asked = parseIntent(message);
  const pasted = await answerPaste(message, { network, lookup, word: !asked });
  if (pasted) return pasted;
  const intent = named(asked, token);
  if (!intent) return answerMention(message, { network, lookup });
  const attempt = spend && ["swap", "send", "sell"].includes(intent.type) ? await spend(message) : null;
  if (attempt?.done) return receiptFor(attempt, network.id);
  if (attempt?.answer) return attempt.answer;
  const reply = await prepare(intent, { network, address, hash, last: token, aiMaySell: !!attempt });
  return attempt ? { ...reply, text: `${attempt.reason}\n\n${reply.text}` } : reply;
}

const STARTERS = ["Show tokens", "Check my wallet balance", "Explain my latest transaction"];

// Live price, and what the user's own holding is worth.
async function answerPrice({ token: name }, { network, address, last }) {
  const [{ findTokens, readToken, tokenRows, tokenWarning }, { getHoldings }] = await Promise.all([import("../gno/tokenInfo.js"), import("../gno/tokens.js")]);
  const held = address ? await getHoldings(network, address).catch(() => []) : [];
  if (/^u?gnot$/i.test(name)) {
    const gnot = held.find((t) => t.key === "ugnot");
    if (!gnot?.price) return { text: "I could not read the GNOT price right now." };
    return { text: `1 GNOT is **$${Number(gnot.price.toPrecision(4))}**. Your ${gnot.balanceText} GNOT is worth about **$${(gnot.balance * gnot.price).toFixed(2)}**.` };
  }
  const tokens = await findTokens(network, name.includes("/") ? { key: name } : { symbol: name });
  if (tokens.length === 0) return { text: `I could not find ${name.toUpperCase()} on GnoSwap.` };
  if (tokens.length > 1) return { text: `${tokens.length} tokens are called ${tokens[0].symbol}. Paste the path of the one you mean.` };
  const token = await readToken(network, tokens[0]);
  const mine = held.find((t) => t.key === token.key);
  const price = token.price ? `1 ${token.symbol} is **$${Number(token.price.toPrecision(4))}**.` : `${token.symbol} has no price in dollars here.`;
  const warning = tokenWarning(token);
  return {
    text: `${price}${mine && token.price ? ` Your ${mine.balanceText} ${token.symbol} is worth about **$${(mine.balance * token.price).toFixed(2)}**.` : ""}${warning ? ` ${warning}` : ""}`,
    card: { title: `${token.symbol} on ${network.name}`, rows: tokenRows(token) },
    actions: [{ type: "OPEN_SWAP", label: `Buy ${token.symbol}`, from: "GNOT", to: token.key }],
    token: { ...(last?.key === token.key ? last : null), key: token.key, symbol: token.symbol },
  };
}

// "Buy" without an amount, or with a number of tokens, gets the token's details and the cost.
async function answerAsk({ symbol, count }, { network }) {
  if (/^u?gnots?$/i.test(symbol)) return { text: "GNOT is what you pay with here, so you buy it on an exchange. To buy a token with it, type **Buy GNS with 1 GNOT**." };
  const { findTokens, readToken } = await import("../gno/tokenInfo.js");
  const tokens = await findTokens(network, parseLink(symbol) ?? { symbol });
  if (tokens.length === 0) return { text: `I could not find ${symbol} on GnoSwap.`, followUps: ["Show tokens"] };
  if (tokens.length > 1) return { text: `${tokens.length} tokens are called ${tokens[0].symbol}. Which one?`, followUps: tokens.slice(0, 4).map((t) => t.key) };
  const reply = await describeToken(tokens[0], network);
  if (!count) return reply;
  const { price } = await readToken(network, tokens[0]);
  const cost = price ? await inGnot({ usd: String(price * Number(count)) }, network) : null;
  return cost?.amount ? { ...reply, text: `${count} ${tokens[0].symbol} costs about **${cost.amount} GNOT** right now.\n\nType **${cost.amount}** to buy that much, or any other amount.` } : reply;
}

async function prepare(intent, { network, address, hash, last, aiMaySell }) {
  switch (intent.type) {
    case "explain":
      return answerExplain(intent, { network, address, hash });
    case "swap": {
      const order = intent.from === "GNOT" ? await inGnot(intent, network) : intent;
      if (order.problem) return { text: order.problem };
      const short = address && intent.from === "GNOT" ? await shortOf(order, { network, address }).catch(() => null) : null;
      if (short) return { text: short, followUps: ["Check my wallet balance"] };
      return {
        text: `I can set up a swap of **${intent.from === "GNOT" ? moneyText(order) : `${order.amount} ${order.from}`}** to **${intent.label ?? intent.to.split(".").at(-1)}** on GnoSwap. You will see the live price and a safety check before you approve.`,
        actions: [{ type: "OPEN_SWAP", label: "Open swap", from: intent.from, to: intent.to, amount: order.amount }],
        token: last,
      };
    }
    case "permissions":
    case "activity":
    case "stopAi":
      return answerAccount(intent, { network, address });
    case "ask":
      return answerAsk(intent, { network });
    case "tokens":
      return answerTokens(network);
    case "sell":
      return answerSell(intent, { network, address, last, aiMaySell });
    case "price":
      return answerPrice(intent, { network, address, last });
    case "hello":
      return { text: "Hi. Tell me what to do with your wallet, such as **Buy GNS with 1 GNOT**, or ask about a transaction.", followUps: STARTERS };
    case "thanks":
      return { text: "You are welcome. What next?", followUps: last ? ["Sell it", "Check my wallet balance", "Explain my latest transaction"] : STARTERS };
    case "send":
      return {
        text: `I filled in a transfer of **${intent.amount} ${intent.token}**${intent.to ? "" : ". Add the recipient address"}. Check the details, then you approve it.`,
        actions: [{ type: "OPEN_SEND", label: "Open send", token: intent.token, amount: intent.amount, to: intent.to }],
      };
    case "balance": {
      if (!address) return { text: "Create or import a wallet first, then I can read your balance." };
      const { getHoldings } = await import("../gno/tokens.js");
      const held = await getHoldings(network, address);
      return {
        text: `Here is what you hold on ${network.name} right now.`,
        card: { title: "Balance", rows: held.map((t) => ({ label: t.symbol, value: t.balanceText })) },
        actions: [{ type: "OPEN_ASSETS", label: "Open assets" }],
      };
    }
    case "limit":
      return {
        text: `I can set your personal limit to **${intent.amount} GNOT** per transaction. It is stored on chain, and this wallet refuses anything above it.`,
        actions: [{ type: "OPEN_GUARD", label: "Set my limit", limit: intent.amount }],
      };
    default: {
      const [{ findGuard }, { lookupTarget }] = await Promise.all([import("../gno/guard.js"), import("../safety/lookup.js")]);
      const guard = await findGuard(network, address).catch(() => null);
      const info = await lookupTarget(network, guard, intent.target);
      return {
        text: describeLookup(info),
        card: { title: network.name, rows: [{ label: info.isApp ? "App" : "Address", value: info.target }, ...(info.creator ? [{ label: "Published by", value: info.creator }] : [])] },
        actions: [{ type: "OPEN_GUARD", label: "Open Guard", target: intent.target }],
      };
    }
  }
}
