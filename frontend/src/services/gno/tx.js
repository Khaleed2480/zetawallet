import { decodeTxMessages } from "@gnolang/gno-js-client";
import { Tx } from "@gnolang/tm2-js-client";
import { getProvider } from "./rpc.js";
import { encodeMessage } from "./messages.js";
import { decodeEvents } from "./events.js";

const SIMULATION_GAS = 900_000_000n;

// Signing needs one connection at a time, so calls wait their turn.
let queue = Promise.resolve();
const inOrder = (task) => {
  const run = queue.then(task, task);
  queue = run.catch(() => {});
  return run;
};

// With a session, the limited AI key signs for the account named in the messages.
async function sign(network, wallet, messages, memo, fee, session) {
  const provider = await getProvider(network);
  const tx = { messages: messages.map(encodeMessage), fee, memo, signatures: [] };
  const signed = await inOrder(async () => {
    const status = await provider.getStatus();
    if (status.node_info.network !== network.id) throw new Error("WRONG_CHAIN");
    wallet.connect(provider);
    if (!session) return wallet.signTransaction(tx, decodeTxMessages);
    const { accountNumber, sequence, sessionAddress } = session;
    const result = await wallet.signTransaction(tx, decodeTxMessages, { accountNumber, sequence });
    return { ...result, signatures: result.signatures.map((s) => ({ ...s, session_addr: sessionAddress })) };
  });
  return { provider, signed };
}

// Pulls the useful sentence out of a node error.
export function readableError(error) {
  const log = `${error?.log ?? ""}\n${error?.message ?? ""}`;
  if (/insufficient (funds|coins)|insufficient account funds/i.test(log)) return "There is not enough GNOT to cover this.";
  const panic = /VM panic: ([^\n]+)/.exec(log) ?? /panic: ([^\n]+)/.exec(log) ?? /errors\.go:\d+ - ([^\n]+)/.exec(log);
  return panic ? panic[1].slice(0, 200) : "The network rejected it.";
}

// Runs the messages on a node without changing anything.
// The signed copy offers 1ugnot for a huge gas limit, far under the network minimum price.
export async function simulate({ network, wallet, messages, memo = "", session }) {
  const { provider, signed } = await sign(network, wallet, messages, memo, { gas_wanted: SIMULATION_GAS, gas_fee: "1ugnot" }, session);
  const [result, price] = await Promise.all([
    provider.simulateTx(signed).then((ok) => ({ ok }), (error) => ({ error })),
    provider.getGasPrice().catch(() => null),
  ]);
  if (result.error) {
    if (!result.error.log) throw result.error; // the node was not reached
    return { failed: true, reason: readableError(result.error), events: [] };
  }
  const gasUsed = BigInt(result.ok.gas_used);
  const gasWanted = (gasUsed * 130n) / 100n + 200_000n;
  const { amount, gas } = price ?? { amount: 1, gas: 1000 };
  const fee = (gasWanted * BigInt(amount) * 12n) / (BigInt(gas) * 10n) + 1n;
  return { failed: false, events: decodeEvents(result.ok.response_base.events), gasWanted, fee };
}

const base64 = (bytes) => btoa(String.fromCharCode(...bytes));

// Signs and sends for real. status is confirmed, failed, or unknown when the answer was lost.
export async function broadcast({ network, wallet, messages, memo = "", gasWanted, fee, session }) {
  const { provider, signed } = await sign(network, wallet, messages, memo, { gas_wanted: gasWanted, gas_fee: `${fee}ugnot` }, session);
  const bytes = Tx.encode(signed).finish();
  const hash = base64(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)));
  try {
    const result = await provider.broadcastTxCommit(bytes);
    return { status: "confirmed", hash, height: Number(result.height), result };
  } catch (error) {
    if (error?.log) return { status: "failed", hash, reason: readableError(error) };
    return { status: "unknown", hash };
  }
}
