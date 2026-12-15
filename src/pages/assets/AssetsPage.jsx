import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowLeft, Sparkles, Send } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import NoWallet from "@/components/wallet/NoWallet";
import TokenRow from "@/components/wallet/TokenRow";
import { useTokens } from "@/hooks/useWalletData";
import { tokenValue } from "@/lib/portfolio";
import { asArray } from "@/lib/arrays";
import { usd, num, pct } from "@/lib/format";
import { cn } from "@/lib/cn";

const keyOf = (t) => `${t.symbol}-${t.network}`;

export default function AssetsPage() {
  const navigate = useNavigate();
  const tokens = useTokens();
  const [query, setQuery] = useState("");
  const [net, setNet] = useState("All");
  const [selectedKey, setSelectedKey] = useState(null);

  const data = asArray(tokens.data);
  const networks = useMemo(() => ["All", ...new Set(data.map((t) => t.network))], [data]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter(
      (t) =>
        (net === "All" || t.network === net) &&
        (!q || t.symbol.toLowerCase().includes(q) || t.name.toLowerCase().includes(q))
    );
  }, [data, net, query]);

  const selected = data.find((t) => keyOf(t) === selectedKey) ?? null;

  if (tokens.loading) return <Card><RowSkeletons rows={4} /></Card>;
  if (tokens.noWallet) return <NoWallet message="Your assets appear here once you have a wallet." />;
  if (tokens.error) return <Card><ErrorNotice onRetry={tokens.reload} /></Card>;
  if (data.length === 0) {
    return <Card className="mx-auto max-w-md p-8 text-center text-sm text-muted">No assets found in this wallet yet.</Card>;
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4">
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:border-accent">
          <Search size={15} className="shrink-0 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search token name or symbol"
            className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
          />
        </div>
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1 text-xs">
          {networks.map((n) => (
            <button
              key={n}
              onClick={() => setNet(n)}
              className={cn(
                "h-8 shrink-0 rounded-lg px-3 font-medium transition-colors",
                net === n ? "bg-accent text-black" : "text-muted hover:text-ink"
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className={cn("lg:col-span-3", selected && "hidden lg:block")}>
          {list.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted">No assets match your search.</p>
          ) : (
            <div className="divide-y divide-line">
              {list.map((t) => (
                <button
                  key={keyOf(t)}
                  onClick={() => setSelectedKey(keyOf(t))}
                  className={cn("block w-full text-left hover:bg-elevated", keyOf(t) === selectedKey && "bg-elevated")}
                >
                  <TokenRow token={t} />
                </button>
              ))}
            </div>
          )}
        </Card>

        <div className={cn("lg:col-span-2", !selected && "hidden lg:block")}>
          {selected ? (
            <Card className="p-5">
              <button onClick={() => setSelectedKey(null)} className="mb-3 flex items-center gap-1.5 text-xs text-muted hover:text-ink lg:hidden">
                <ArrowLeft size={14} /> Back to list
              </button>
              <h2 className="text-base font-semibold">{selected.name} ({selected.symbol})</h2>
              <p className="text-xs text-muted">{selected.network}</p>

              <dl className="mt-4 space-y-2.5 text-sm">
                {[
                  ["Balance", `${num(selected.balance)} ${selected.symbol}`],
                  ["Price", selected.price == null ? "Unknown" : usd(selected.price)],
                  ["Estimated value", selected.price == null ? "Unknown" : usd(tokenValue(selected))],
                  ["24h change", selected.change == null ? "Unknown" : pct(selected.change)],
                  ["Network", selected.network],
                  ["Contract", selected.contract ?? "Native coin"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="shrink-0 text-muted">{k}</dt>
                    <dd className="min-w-0 break-all text-right font-mono text-xs">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-5 grid gap-2">
                <Button onClick={() => navigate("/app/send-receive", { state: { token: selected.symbol } })}>
                  <Send size={15} /> Send {selected.symbol}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    navigate("/app/assistant", { state: { prompt: `Tell me about ${selected.name} (${selected.symbol}) in my wallet` } })
                  }
                >
                  <Sparkles size={15} /> Ask AI about {selected.symbol}
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="p-8 text-center text-sm text-muted">Select an asset to see its details.</Card>
          )}
        </div>
      </div>
    </div>
  );
}