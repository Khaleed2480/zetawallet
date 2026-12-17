import { getApprovalCalls, getLatestHeight } from "./indexer.js";
import { callMessage } from "./messages.js";
import { evaluate, quote } from "./rpc.js";
import { listTokens } from "./tokens.js";
import { ROUTER_ADDRESS } from "./gnoswap.js";
import { fromUnits } from "./units.js";

const UNLIMITED = 1n << 62n;

// The history server is too slow to search every block in one request.
const STEP = 500_000;

const savedKey = (network, address) => `zetora-approvals ${network.id} ${address}`;

function readSaved(network, address) {
  try {
    const saved = JSON.parse(localStorage.getItem(savedKey(network, address)));
    return Array.isArray(saved?.calls) && Number.isInteger(saved.height) && Number.isInteger(saved.from) ? saved : null;
  } catch {
    return null;
  }
}

// Newest first, one entry for each token and spender.
export const mergeCalls = (...lists) => [...new Map(lists.flat().reverse().map((call) => [call.id, call])).values()].reverse();

// Searches from the newest block down, one step at a time. done = { height, from, calls } says what was searched.
// Each step is saved, so a search that fails carries on from there next time.
export async function searchCalls({ search, latest, done, onStep }) {
  const step = (after, upTo) => search(after, upTo).catch(() => search(after, upTo));
  let state = done && done.height <= latest ? done : { height: latest, from: latest, calls: [] };
  while (state.height < latest) {
    const upTo = Math.min(latest, state.height + STEP);
    state = { ...state, height: upTo, calls: mergeCalls(await step(state.height, upTo), state.calls) };
    await onStep(state);
  }
  while (state.from > 0) {
    const after = Math.max(0, state.from - STEP);
    state = { ...state, from: after, calls: mergeCalls(state.calls, await step(after, state.from)) };
    await onStep(state);
  }
  return state.calls;
}

// Finds past Approve calls, then asks each token what is still allowed right now.
// Old blocks never change, so each one is searched once and the public result is remembered.
export async function getApprovals(network, address, onPart) {
  const done = readSaved(network, address);
  const latest = await getLatestHeight(network);
  let shown = -1;
  const calls = await searchCalls({
    latest,
    done,
    search: (after, upTo) => getApprovalCalls(network, address, after, upTo),
    onStep: async (state) => {
      localStorage.setItem(savedKey(network, address), JSON.stringify(state));
      if (state.from === 0 || state.calls.length === shown) return;
      shown = state.calls.length;
      onPart?.(await stillAllowed(network, address, state.calls));
    },
  });
  return stillAllowed(network, address, calls);
}

async function stillAllowed(network, address, calls) {
  const tokens = await listTokens(network).catch(() => []);
  const rows = await Promise.all(
    calls.map(async ({ id, pkgPath, extra, spender, height }) => {
      const args = [...extra.map(quote), `address(${quote(address)})`, `address(${quote(spender)})`].join(", ");
      const [value] = await evaluate(network, pkgPath, `Allowance(${args})`).catch(() => []);
      if (!/^\d+$/.test(value ?? "") || value === "0") return null;
      const amount = BigInt(value);
      const token = tokens.find((t) => (extra.length ? t.key === `${pkgPath}.${extra[0]}` : t.key.startsWith(`${pkgPath}.`)));
      const unlimited = amount >= UNLIMITED;
      return {
        id,
        token: token?.symbol ?? pkgPath.split("/").at(-1),
        spender,
        spenderName: spender === ROUTER_ADDRESS ? "GnoSwap router" : null,
        network: network.name,
        unlimited,
        amount: token ? fromUnits(amount, token.decimals) : `${amount} units`,
        grantedAt: `Block ${height}`,
        risk: { level: unlimited ? "high" : "review", note: unlimited ? "This can take all of this token, now and later." : "This can take up to the allowed amount without asking again." },
        revoke: [callMessage(address, pkgPath, "Approve", [...extra, spender, "0"])],
      };
    })
  );
  return rows.filter(Boolean);
}
