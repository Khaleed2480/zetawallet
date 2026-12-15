import { callsFor } from "./orders.js";
import { loadAiKey, parseOrder, readSettings, refusalFor, safeForAi } from "./spending.js";
import { reviewTransaction } from "../safety/review.js";
import { broadcast } from "../gno/tx.js";
import { remainingOf } from "../gno/session.js";
import { fromUnits } from "../gno/units.js";

const handOver = (reason) => ({ done: false, reason: `${reason} You can still approve it yourself.` });

// "Buy it" means the token the user pasted last in this chat.
const named = (order, token) => (order?.type === "buy" && /^(it|this)$/i.test(order.symbol) && token ? { ...order, symbol: token.key } : order);

// Carries out a clear order with the limited AI key. Returns null when AI spending is not in use.
// When anything is unusual it spends nothing and hands the order to the normal approval screen.
export async function spendWithAi(message, { network, address, wallet, token }) {
  const order = named(parseOrder(message), token);
  const saved = order && address ? readSettings(network, address) : null;
  if (!saved || saved.paused) return null;
  if (!wallet) return handOver("Your wallet is locked, so I cannot spend.");

  let plan;
  try {
    const { settings, key, session } = await loadAiKey({ network, address, wallet });
    if (!session) return null;
    const refusal = refusalFor(order, settings, session);
    if (refusal) return handOver(refusal);

    const { messages, summary, problem } = await callsFor(order, { network, address });
    if (problem) return handOver(problem);

    const signer = { address, accountNumber: session.accountNumber, sequence: session.sequence, sessionAddress: session.address };
    const { simulation, report } = await reviewTransaction({ network, wallet: key, address, messages, memo: "", fromSite: false, session: signer });
    if (!safeForAi(report)) return handOver(`I stopped because of the safety check: ${report.headline}.`);
    const paid = -(report.changes.find((c) => c.key === "ugnot")?.amount ?? 0n);
    const total = paid + report.deposit + simulation.fee;
    if (total > remainingOf(session)) return handOver(`With fees this needs ${fromUnits(total)} GNOT, which is over your AI limit.`);
    plan = { key, messages, signer, simulation, summary, report, left: remainingOf(session) - total };
  } catch {
    return handOver("I could not check this on the network, so I spent nothing.");
  }

  const { key, messages, signer, simulation, summary, report, left } = plan;
  let outcome;
  try {
    outcome = await broadcast({ network, wallet: key, messages, gasWanted: simulation.gasWanted, fee: simulation.fee, session: signer });
  } catch {
    return handOver("The network did not answer, so I spent nothing.");
  }
  return { done: true, outcome, summary, changes: report.changes, deposit: report.deposit, fee: simulation.fee, left };
}
