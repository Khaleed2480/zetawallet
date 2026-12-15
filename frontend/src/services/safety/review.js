import { getGnotBalance, getPackageMeta, getProvider } from "../gno/rpc.js";
import { simulate } from "../gno/tx.js";
import { getPrices, listTokens } from "../gno/tokens.js";
import { findGuard, getNotes, getRules } from "../gno/guard.js";
import { scan, targetsOf } from "./scan.js";

async function packageFacts(network, path) {
  const meta = await getPackageMeta(network, path);
  if (!meta?.height) return null;
  const provider = await getProvider(network);
  const block = await provider.getBlock(Number(meta.height));
  const publishedAt = Date.parse(block?.block?.header?.time);
  return Number.isNaN(publishedAt) ? null : { publishedAt };
}

const orNull = (promise) => promise.catch(() => null);

// Gathers everything the scan needs, then scans. Optional facts that fail become a visible finding.
export async function reviewTransaction({ network, wallet, address, messages, memo, fromSite, session }) {
  const balance = await getGnotBalance(network, address);
  if (balance === 0n) {
    return { simulation: { failed: true }, report: scan({ messages, address, balance, fromSite, guardChecked: true, simulation: { failed: true, events: [], reason: `this account has no GNOT on ${network.name}.` } }) };
  }
  const targets = targetsOf(messages);
  const guard = await orNull(findGuard(network, address));
  const [simulation, tokenList, prices, rules, facts] = await Promise.all([
    simulate({ network, wallet, messages, memo, session }),
    listTokens(network).catch(() => []),
    getPrices(network),
    guard ? getRules(network, guard, address).then((value) => ({ value }), () => null) : null,
    Promise.all(
      targets.map(async (target) => ({
        target,
        notes: guard ? await orNull(getNotes(network, guard, target)) : null,
        meta: target.startsWith("gno.land/") ? await orNull(packageFacts(network, target)) : null,
      }))
    ),
  ]);
  const report = scan({
    messages,
    simulation,
    address,
    balance,
    prices,
    fromSite,
    rules: rules?.value ?? null,
    tokens: Object.fromEntries(tokenList.map((t) => [t.key, t])),
    notes: Object.fromEntries(facts.map((f) => [f.target, f.notes])),
    packages: Object.fromEntries(facts.map((f) => [f.target, f.meta])),
    guardChecked: !!guard && !!rules && facts.every((f) => f.notes),
  });
  return { simulation, report };
}
