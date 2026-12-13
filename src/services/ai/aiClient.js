import { api, USE_MOCK } from "@/services/api/client";
import { delay } from "@/lib/delay";
import { usd, num } from "@/lib/format";

// REAL (backend dev): POST /ai/chat
//   request:  { message, history, context: { address, network, tokens } }
//   response: { text, card?, actions?, followUps? }
// Only public data goes in `context`. Never keys or seed phrases.
export async function sendMessage({ message, history, context }) {
  if (!USE_MOCK) {
    return api("/ai/chat", {
      method: "POST",
      body: {
        message,
        history: history.slice(-10).map((m) => ({ role: m.role, text: m.text })),
        context,
      },
    });
  }
  await delay(900);
  return demoReply(message, context);
}

// ---------- DEMO RESPONSES (frontend testing only) ----------
const TOKEN_RE = /\b(eth|usdc|usdt|wbtc|gnot|arb|link)\b/i;
const SIGN_NOTE = "You review everything and approve it in your wallet. I can't send or sign for you.";

function demoReply(message, ctx) {
  const m = message.toLowerCase();
  const reply = (r) => ({ actions: [], followUps: [], ...r, demo: true });

  if (/\b(send|transfer)\b/.test(m)) {
    if (/\bhow\b/.test(m)) {
      return reply({
        text: `To send crypto: pick the token, paste the recipient address, enter an amount, then review the fee and summary. Your wallet asks for the final approval. ${SIGN_NOTE}`,
        actions: [{ type: "OPEN_SEND", label: "Open Send form" }],
        followUps: ["What is a gas fee?", "Check my wallet balance"],
      });
    }
    const amount = m.match(/(\d+(?:\.\d+)?)/)?.[1];
    const token = m.match(TOKEN_RE)?.[1]?.toUpperCase() ?? "ETH";
    return reply({
      text: amount
        ? `I can open the Send form with ${amount} ${token} filled in. You'll add the recipient and check the fee yourself. ${SIGN_NOTE}`
        : `Tell me the token and amount, or open the Send form directly. ${SIGN_NOTE}`,
      actions: [
        amount
          ? { type: "OPEN_SEND", token, amount, label: `Send ${amount} ${token}` }
          : { type: "OPEN_SEND", label: "Open Send form" },
      ],
      followUps: ["What is a gas fee?"],
    });
  }

  if (/balance|how much|holdings|what do i (have|hold)/.test(m)) {
    const tokens = ctx?.tokens ?? [];
    if (!tokens.length) {
      return reply({
        text: "I can't see a balance yet. Connect your wallet first, or the balance service hasn't answered.",
      });
    }
    const priced = tokens.some((t) => t.price != null);
    const total = tokens.reduce((s, t) => s + t.balance * (t.price ?? 0), 0);
    return reply({
      text: "Here is what I can read from your connected wallet right now.",
      card: {
        type: "wallet",
        title: "Wallet balance",
        rows: [
          ...tokens.map((t) => ({
            label: `${t.symbol} · ${t.network}`,
            value: t.price != null ? `${num(t.balance)} (${usd(t.balance * t.price)})` : num(t.balance),
          })),
          ...(priced ? [{ label: "Total", value: usd(total) }] : []),
        ],
      },
      actions: [{ type: "OPEN_ASSETS", label: "Open My Assets" }],
      followUps: ["Show me my recent wallet activity"],
    });
  }

  if (/allowance|approv/.test(m)) {
    return reply({
      text: "A token approval lets a smart contract spend your tokens up to a limit. Approving does not move tokens immediately, but it grants future spending rights. An unlimited allowance means the contract can spend all of that token until you revoke it. Check the contract address, the amount requested, and whether you trust the app before approving.",
      actions: [{ type: "OPEN_APPROVALS", label: "Review my approvals" }],
      followUps: ["Help me understand this smart contract"],
    });
  }

  if (/gas|fee/.test(m)) {
    return reply({
      text: "Gas is the fee paid to the network's validators for processing your transaction. It depends on how busy the network is and how complex the transaction is. Failed transactions can still cost gas because the network did the work. Layer 2 networks such as Arbitrum and Base usually cost much less than Ethereum mainnet.",
      actions: [{ type: "OPEN_LEARN", label: "Read more in DeFi Learning" }],
      followUps: ["How do I send crypto?"],
    });
  }

  if (/transaction|activity|history/.test(m)) {
    return reply({
      text: "I can't read your transaction history yet, because the history service isn't connected. Once it is, I'll be able to show each transaction and explain it in plain language, including fees and any contract it touched.",
      actions: [{ type: "OPEN_TRANSACTIONS", label: "Open Transactions" }],
    });
  }

  if (/defi|decentralized finance/.test(m)) {
    return reply({
      text: "DeFi (decentralized finance) means financial services such as swapping, lending and earning yield that run on smart contracts instead of a bank. You keep control of your assets, but you also carry the risk: contracts can have bugs, and a mistaken approval can expose your funds. Understand what a contract can do before you sign.",
      actions: [{ type: "OPEN_LEARN", label: "Open DeFi Learning" }],
      followUps: ["Explain token allowances"],
    });
  }

  if (/smart contract|contract/.test(m)) {
    return reply({
      text: "A smart contract is code on a blockchain that runs exactly as written. When an app asks you to sign, check which contract it targets, whether its source code is verified, and what permission it requests. I can help you read these details, but I can't guarantee any contract is safe. The decision is always yours.",
      actions: [{ type: "OPEN_APPROVALS", label: "Review my approvals" }],
    });
  }

  if (/asset|token/.test(m)) {
    return reply({
      text: "Your assets are listed on the My Assets page, with balances and estimated values.",
      actions: [{ type: "OPEN_ASSETS", label: "Open My Assets" }],
    });
  }

  return reply({
    text: "I can check your balance, explain fees and approvals, and take you to Send with details filled in. Try one of the suggestions below.",
    followUps: ["Check my wallet balance", "What is a gas fee?", "How do I send crypto?"],
  });
}