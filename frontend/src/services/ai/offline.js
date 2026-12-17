import { learnTopics } from "../../lib/learnTopics.js";

const words = {
  gas: /\b(gas|fees?)\b/i,
  allowances: /\b(allowances?|approv\w*|permissions?)\b/i,
  swapping: /\b(swap\w*|slippage|trad\w*)\b/i,
  pools: /\b(pools?|liquidity)\b/i,
  staking: /\bstak\w*/i,
  security: /\b(safe\w*|secur\w*|scams?|phrase|seed|keys?|password)\b/i,
  contracts: /\b(contracts?|realms?)\b/i,
  blockchain: /\b(blockchains?|blocks?|gno\.?land)\b/i,
  defi: /\bdefi\b/i,
};

const guide = {
  text: "I did not understand that, and the online AI is not answering right now. These always work:\n\n- **Buy GNS with 1 GNOT**\n- **Sell half my GNS**\n- **What is the price of GNS?**\n- **Explain my latest transaction**\n- **Is gno.land/r/gnoswap/router safe?**",
  followUps: ["Check my wallet balance", "Explain my latest transaction", "Swap 1 GNOT to GNS", "What is a gas fee?"],
};

// Used only when the online AI fails. It says so, and answers from the built in guides.
export function answerOffline(message) {
  if (/\b(send|transfer)\b/i.test(message) && /\bhow\b/i.test(message)) {
    return { text: "Open Send, paste the address that starts with g1, and enter the amount. Zetora tries it first and shows what will happen before you approve.\n\nThe online AI is not answering right now, so this comes from the built in guides.", actions: [{ type: "OPEN_SEND", label: "Open send", token: "GNOT" }] };
  }
  const topic = learnTopics.find((t) => message.toLowerCase().includes(t.title.toLowerCase())) ?? learnTopics.find((t) => words[t.id]?.test(message));
  if (!topic) return guide;
  return {
    text: `**${topic.title}**\n\n${topic.summary}\n\n${topic.points.map((p) => `- ${p}`).join("\n")}\n\nThe online AI is not answering right now, so this comes from the built in guides.`,
    actions: [{ type: "OPEN_LEARN", label: "Open Learn" }],
  };
}
