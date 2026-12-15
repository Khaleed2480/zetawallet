import { getApprovalCalls } from "@/services/gno/indexer";
import { callMessage } from "@/services/gno/messages";
import { evaluate, quote } from "@/services/gno/rpc";
import { listTokens } from "@/services/gno/tokens";
import { ROUTER_ADDRESS } from "@/services/gno/gnoswap";
import { fromUnits } from "@/services/gno/units";

const UNLIMITED = 1n << 62n;

// Finds past Approve calls, then asks each token what is still allowed right now.
export async function getApprovals(network, address) {
  const [calls, tokens] = await Promise.all([getApprovalCalls(network, address), listTokens(network).catch(() => [])]);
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
