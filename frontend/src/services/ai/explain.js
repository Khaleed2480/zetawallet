const ACTIONS = [{ type: "OPEN_TRANSACTIONS", label: "See transactions" }];

// Explains a transaction from what the chain recorded, without the AI service.
export function explainTransaction(tx) {
  const failed = tx.status === "failed";
  const { swap } = tx;
  const rows = [];
  let text;

  if (swap) {
    text = failed ? `You tried to swap **${swap.paid.text}** for ${swap.got.symbol}.` : `You swapped **${swap.paid.text}** for ${swap.got.symbol}. The swap guaranteed you at least **${swap.got.text}**.`;
    rows.push({ label: "Paid", value: swap.paid.text }, { label: "Received, at least", value: swap.got.text });
    if (failed) rows.length = 0;
  } else if (tx.type === "receive") {
    text = failed ? `Someone tried to send you **${tx.amount}**.` : `You received **${tx.amount}**.`;
    rows.push({ label: "From", value: tx.from });
  } else if (tx.type === "send") {
    text = failed ? `You tried to send **${tx.amount}**.` : `You sent **${tx.amount}**.`;
    rows.push({ label: "To", value: tx.to });
  } else if (tx.published) {
    text = failed ? "You tried to publish an app on Gno.land." : "You published code on Gno.land. Your GNOT pays a storage deposit for the space it uses.";
  } else {
    text = `You ${failed ? "tried to use" : "used"} an app on Gno.land: **${tx.title}**.`;
    if (tx.amount !== "None") rows.push({ label: "Sent with it", value: tx.amount });
  }
  if (tx.type !== "send" && tx.type !== "receive") rows.push({ label: "App", value: tx.contract });

  text += failed ? " It did not go through, so nothing moved, but the network fee may still have been charged." : " It went through.";
  rows.push({ label: "Network fee", value: tx.fee }, { label: "Network", value: tx.network }, { label: "When", value: tx.time });
  return { text, card: { title: tx.title, rows, hash: tx.hash, chainId: tx.chainId }, actions: ACTIONS };
}

// Picks the one the user pressed, then one with the same title, then the newest.
export function pickTransaction(list, { hash, title }) {
  if (hash) return list.find((tx) => tx.hash === hash) ?? null;
  return list.find((tx) => title && title.startsWith(tx.title)) ?? list[0] ?? null;
}

export async function answerExplain(intent, { network, address, hash }) {
  if (!address) return { text: "Create or import a wallet first, then I can read your transactions." };
  const { getTransactions } = await import("../gno/transactions.js");
  const list = await getTransactions(network, address);
  const tx = pickTransaction(list, { hash, title: intent.title });
  if (!tx) return { text: `I found no ${hash ? "such transaction" : "transactions"} for your wallet on ${network.name}.`, actions: ACTIONS };
  return explainTransaction(tx);
}
