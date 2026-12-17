// Questions about the user's own account, answered from the chain.
const NO_WALLET = { text: "Create or import a wallet first, then I can read your account." };
const DAY = 86_400_000;

export function parseAccount(text) {
  if (/\b(?:who|what|which apps?|any apps?|anyone|can apps?)\b.*\b(?:can )?(?:spend|take|move|access|use)\b.*\bmy (?:tokens?|coins?|money|gnot)\b|\b(?:my|token) (?:permissions|approvals|allowances)\b/i.test(text)) return { type: "permissions" };
  if (/\b(?:what|how much) (?:did|have) i (?:spend|spent|done?|paid?|do)\b|\bmy (?:recent |latest )?(?:activity|history|transactions)\b/i.test(text)) return { type: "activity" };
  if (/\b(?:stop|pause|disable|turn off|switch off|cancel)\b.*\bai\b/i.test(text)) return { type: "stopAi" };
  return null;
}

export function describePermissions(list, network) {
  if (list.length === 0) return { text: `No app can spend your tokens on ${network.name} right now. This covers permissions you gave directly.`, actions: [{ type: "OPEN_APPROVALS", label: "Open permissions" }] };
  const unlimited = list.filter((p) => p.unlimited).length;
  return {
    text: `**${list.length}** ${list.length === 1 ? "permission is" : "permissions are"} still open.${unlimited ? ` **${unlimited}** of them ${unlimited === 1 ? "has" : "have"} no limit, so remove what you do not use.` : ""}`,
    card: { title: "Who can spend your tokens", rows: list.slice(0, 6).map((p) => ({ label: p.token, value: `${p.unlimited ? "Unlimited" : p.amount}, ${p.spenderName ?? p.spender}` })) },
    actions: [{ type: "OPEN_APPROVALS", label: "Review and remove" }],
  };
}

export function describeActivity(list, network, now = Date.now()) {
  const recent = list.filter((tx) => tx.at && now - new Date(tx.at).getTime() < DAY);
  const actions = [{ type: "OPEN_TRANSACTIONS", label: "See transactions" }];
  if (recent.length === 0) return { text: `You have no transactions on ${network.name} in the last 24 hours.`, actions };
  return {
    text: `You have **${recent.length}** ${recent.length === 1 ? "transaction" : "transactions"} on ${network.name} in the last 24 hours.`,
    card: { title: "Last 24 hours", rows: recent.slice(0, 6).map((tx) => ({ label: tx.time, value: `${tx.title}${tx.status === "failed" ? " (failed)" : ""}` })) },
    actions,
  };
}

export async function answerAccount({ type }, { network, address }) {
  if (type === "stopAi") return { text: "Open AI Spending and switch off **AI can spend**. After that I only prepare things, and you approve each one.", actions: [{ type: "OPEN_AI_SPENDING", label: "Open AI Spending" }] };
  if (!address) return NO_WALLET;
  if (type === "permissions") {
    const { getApprovals } = await import("../gno/approvals.js");
    return describePermissions(await getApprovals(network, address), network);
  }
  const { getTransactions } = await import("../gno/transactions.js");
  return describeActivity(await getTransactions(network, address), network);
}
