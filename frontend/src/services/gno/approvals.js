import { getApprovalCalls, getLatestHeight, recentStart } from "./indexer.js";
import { callMessage } from "./messages.js";
import { evaluate, quote } from "./rpc.js";
import { listTokens } from "./tokens.js";
import { ROUTER_ADDRESS } from "./gnoswap.js";
import { fromUnits } from "./units.js";

const UNLIMITED = 1n << 62n;

const savedKey = (network, address) => `zetora-approvals ${network.id} ${address}`;

function readSaved(network, address) {
  try {
    const saved = JSON.parse(localStorage.getItem(savedKey(network, address)));
    return Array.isArray(saved?.calls) && Number.isInteger(saved.height) ? saved : null;
  } catch {
    return null;
  }
}

// Newest first, one entry for each token and spender.
export const mergeCalls = (...lists) => [...new Map(lists.flat().reverse().map((call) => [call.id, call])).values()].reverse();

// Finds past Approve calls, then asks each token what is still allowed right now.
// Old blocks never change, so each one is searched once and the public result is remembered.
export async function getApprovals(network, address, onRecent) {
  const saved = readSaved(network, address);
  const latest = await getLatestHeight(network);
  let calls;
  if (saved) {
    calls = mergeCalls(await getApprovalCalls(network, address, Math.min(saved.height, latest)), saved.calls);
  } else {
    const all = getApprovalCalls(network, address, 0);
    all.catch(() => {}); // handled below, after the recent part is shown
    const recent = await getApprovalCalls(network, address, recentStart(latest)).catch(() => null);
    if (recent) onRecent?.(await stillAllowed(network, address, recent));
    calls = await all;
  }
  localStorage.setItem(savedKey(network, address), JSON.stringify({ height: latest, calls }));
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
