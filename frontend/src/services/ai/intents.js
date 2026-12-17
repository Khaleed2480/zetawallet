import { fromUnits } from "../gno/units.js";
import { answerExplain } from "./explain.js";
import { answerPaste } from "./paste.js";

// Understands clear wallet commands on the device, so they work without the AI service.
// It only prepares a screen. Nothing here can sign or send.
const AMOUNT = "(\\d+(?:\\.\\d+)?|\\.\\d+)";
const ADDRESS = /\bg1[a-z0-9]{38}\b/;
const APP = /\bgno\.land\/r\/[a-z0-9_./-]*[a-z0-9_]/;

export function parseIntent(message) {
  const text = message.trim();
  // First, because a transaction title can contain words such as "Sent 1 GNOT".
  const explain = /^(?:please )?(?:explain|describe|what (?:was|is|happened (?:in|with)))\s+(?:my|this|the)\s+(?:last |latest |recent |newest )?transaction\b[?.]*(?::\s*(.+))?$/i.exec(text);
  if (explain) return { type: "explain", title: explain[1] ?? "" };
  const named = new RegExp(`\\bbuy\\s+(?:some\\s+)?(gno\\.land/r/[\\w./-]*\\w|it|this)\\s+(?:with|for|using)\\s+${AMOUNT}\\s*gnot`, "i").exec(text);
  if (named) return { type: "swap", amount: named[2], from: "GNOT", to: named[1] };

  const swap =
    new RegExp(`\\b(?:swap|convert|exchange|trade)\\s+${AMOUNT}\\s*([a-z]\\w*)\\s+(?:to|for|into)\\s+([a-z]\\w*)`, "i").exec(text);
  if (swap) return { type: "swap", amount: swap[1], from: swap[2].toUpperCase(), to: swap[3].toUpperCase() };

  const buy = new RegExp(`\\bbuy\\s+(?:some\\s+)?([a-z]\\w*)\\s+(?:with|for|using)\\s+${AMOUNT}\\s*([a-z]\\w*)`, "i").exec(text);
  if (buy) return { type: "swap", amount: buy[2], from: buy[3].toUpperCase(), to: buy[1].toUpperCase() };

  const sell = new RegExp(`\\bsell\\s+${AMOUNT}\\s*([a-z]\\w*)(?:\\s+(?:to|for|into)\\s+([a-z]\\w*))?`, "i").exec(text);
  if (sell) return { type: "swap", amount: sell[1], from: sell[2].toUpperCase(), to: (sell[3] ?? "GNOT").toUpperCase() };

  const limit = new RegExp(`\\b(?:limit|cap|never (?:send|spend) more than)\\b.*?${AMOUNT}\\s*gnot`, "i").exec(text);
  if (limit) return { type: "limit", amount: limit[1] };

  const send = new RegExp(`\\b(?:send|transfer|pay)\\s+${AMOUNT}\\s*([a-z]\\w*)?`, "i").exec(text);
  if (send) {
    const word = (send[2] ?? "").toUpperCase();
    return { type: "send", amount: send[1], token: !word || word === "TO" ? "GNOT" : word, to: ADDRESS.exec(text)?.[0] ?? "" };
  }

  if (/\b(my|wallet) (\w+ )?balance\b|\bhow much (gnot|money)?\s*do i have\b/i.test(text)) return { type: "balance" };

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

// Reads "it" as the token the user pasted last.
function named(intent, token) {
  if (intent?.type !== "swap" || !/^(it|this)$/i.test(intent.to)) return intent;
  return token ? { ...intent, to: token.key, label: token.symbol } : null;
}

function receiptFor({ outcome, summary, changes, deposit, fee, left }, chainId) {
  const rows = [
    ...changes.map((c) => ({ label: c.amount < 0n ? "Paid" : "Received, about", value: c.text })),
    ...(deposit > 0n ? [{ label: "Storage deposit", value: `${fromUnits(deposit)} GNOT` }] : []),
    { label: "Network fee", value: `${fromUnits(fee)} GNOT` },
  ];
  const actions = [{ type: "OPEN_TRANSACTIONS", label: "See transactions" }];
  if (outcome.status === "confirmed") {
    return {
      text: `Done. ${summary}.`,
      card: { title: "Paid by AI", hash: outcome.hash, chainId, rows: [...rows, { label: "AI limit left", value: `${fromUnits(left > 0n ? left : 0n)} GNOT` }, { label: "Transaction", value: outcome.hash }] },
      actions,
    };
  }
  if (outcome.status === "failed") return { text: `It did not go through: ${outcome.reason} A small fee may still have been charged.`, actions };
  return { text: "I sent it but lost the answer. Check your transactions before you ask again, so you do not pay twice.", card: { title: "Not confirmed", hash: outcome.hash, chainId, rows: [{ label: "Transaction", value: outcome.hash }] }, actions };
}

// Returns a chat reply, or null when the message should go to the AI service.
// spend carries out clear orders when the user turned AI spending on.
export async function answerLocally(message, { network, address, spend, token, hash }) {
  const lookup = (target) => prepare({ type: "check", target }, { network, address });
  const pasted = await answerPaste(message, { network, lookup });
  if (pasted) return pasted;
  const intent = named(parseIntent(message), token);
  if (!intent) return null;
  const attempt = spend && ["swap", "send"].includes(intent.type) ? await spend(message) : null;
  if (attempt?.done) return receiptFor(attempt, network.id);
  const reply = await prepare(intent, { network, address, hash });
  return attempt ? { ...reply, text: `${attempt.reason}\n\n${reply.text}` } : reply;
}

async function prepare(intent, { network, address, hash }) {
  switch (intent.type) {
    case "explain":
      return answerExplain(intent, { network, address, hash });
    case "swap":
      return {
        text: `I can set up a swap of **${intent.amount} ${intent.from}** to **${intent.label ?? intent.to}** on GnoSwap. You will see the live price and a safety check before you approve.`,
        actions: [{ type: "OPEN_SWAP", label: "Open swap", from: intent.from, to: intent.to, amount: intent.amount }],
      };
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
