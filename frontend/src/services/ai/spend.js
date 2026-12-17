import { callsFor } from "./orders.js";
import { isIt } from "./buyWords.js";
import { inGnot, shortOf } from "./money.js";
import { parseSell, planSale } from "./sell.js";
import { loadAiKey, parseOrder, readSettings, refusalFor, safeForAi, timeRefusal } from "./spending.js";
import { NATIVE, swapMessages } from "../gno/gnoswap.js";
import { reviewTransaction } from "../safety/review.js";
import { broadcast } from "../gno/tx.js";
import { remainingOf } from "../gno/session.js";
import { fromUnits } from "../gno/units.js";

const handOver = (reason) => ({ done: false, reason: `${reason} You can still approve it yourself.` });
const gnotIn = (report) => report.changes.find((c) => c.key === NATIVE)?.amount ?? 0n;

// "Buy it" means the last token in this chat.
const named = (order, token) => (order?.type === "buy" && isIt(order.symbol) && token ? { ...order, symbol: token.key } : order);

// Buys and payments use the limited AI key, so Gno.land itself enforces the cap.
async function planPayment(typed, { network, address, settings, key, session }) {
  const order = await inGnot(typed, network);
  if (order.problem) return { problem: order.problem };
  const refusal = refusalFor(order, settings, session) ?? (await shortOf(order, { network, address }));
  if (refusal) return { problem: refusal };

  const { messages, summary, problem } = await callsFor(order, { network, address });
  if (problem) return { problem };
  const signer = { address, accountNumber: session.accountNumber, sequence: session.sequence, sessionAddress: session.address };
  const { simulation, report } = await reviewTransaction({ network, wallet: key, address, messages, memo: "", fromSite: false, session: signer });
  if (!safeForAi(report)) return { problem: `I stopped because of the safety check: ${report.headline}.` };
  const total = report.deposit + simulation.fee - gnotIn(report);
  if (total > remainingOf(session)) return { problem: `With fees this needs ${fromUnits(total)} GNOT, which is over your AI limit.` };
  return { wallet: key, session: signer, messages, simulation, report, summary: order.usd ? `${summary}, about $${order.usd}` : summary, left: remainingOf(session) - total };
}

// The network cap counts GNOT only, so a sale is signed by the main wallet under the checks here.
// The GNOT always comes back to this wallet, and a bad price or any other warning stops it.
async function planSelling(intent, { network, address, wallet, settings, session, token: last }) {
  const refusal = timeRefusal(settings, session);
  if (refusal) return { problem: refusal };
  const sale = await planSale(intent, { network, address, last });
  if (sale.problem) return { answer: { text: sale.problem, followUps: sale.followUps } };
  const { token, units, amount, quote } = sale;
  if (!quote) return { problem: `GnoSwap has no price for ${token.symbol} right now.` };

  const minimum = (quote.received * 99n) / 100n;
  const deadline = Math.floor(Date.now() / 1000) + 300;
  const messages = swapMessages({ address, from: token.key, to: NATIVE, amount: units, route: quote.route, minimum, deadline });
  const { simulation, report } = await reviewTransaction({ network, wallet, address, messages, memo: "", fromSite: false });
  if (!safeForAi(report)) return { problem: `I stopped because of the safety check: ${report.headline}.` };
  if (simulation.fee >= quote.received) {
    return { problem: `I stopped because the fee is ${fromUnits(simulation.fee)} GNOT and you would only get ${fromUnits(quote.received)} GNOT.` };
  }
  return { wallet, messages, simulation, report, summary: `Sold ${amount} ${token.symbol}`, sold: { key: token.key, symbol: token.symbol } };
}

// Carries out a clear order. Returns null when AI spending is not in use for it.
// When anything is unusual it does nothing and hands the order to the normal approval screen.
export async function spendWithAi(message, { network, address, wallet, token }) {
  const order = named(parseOrder(message), token);
  const sale = order ? null : parseSell(message, true);
  const saved = address ? readSettings(network, address) : null;
  if ((!order && !sale) || !saved || saved.paused) return null;
  if (sale && (!saved.canSell || !/^u?gnot$/i.test(sale.to))) return null;
  if (!wallet) return handOver("Your wallet is locked, so I cannot do it.");

  let plan;
  try {
    const { settings, key, session } = await loadAiKey({ network, address, wallet });
    if (!session) return handOver("AI Spending is not active on this network any more. Turn it on again in AI Spending.");
    const using = { network, address, wallet, settings, key, session, token };
    plan = await (order ? planPayment(order, using) : planSelling(sale, using));
  } catch {
    return handOver("I could not check this on the network, so I did nothing.");
  }
  if (plan.answer) return { done: false, answer: plan.answer };
  if (plan.problem) return handOver(plan.problem);

  const { messages, simulation, report, summary, sold, left } = plan;
  let outcome;
  try {
    outcome = await broadcast({ network, wallet: plan.wallet, messages, gasWanted: simulation.gasWanted, fee: simulation.fee, session: plan.session });
  } catch {
    return handOver("The network did not answer, so I did nothing.");
  }
  return { done: true, outcome, summary, sold, left, changes: report.changes, deposit: report.deposit, fee: simulation.fee };
}
