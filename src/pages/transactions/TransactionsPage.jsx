import { useMemo, useState } from "react";
import { Search, FlaskConical } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import TransactionRow from "@/components/transactions/TransactionRow";
import TransactionDetails from "@/components/transactions/TransactionDetails";
import NoWallet from "@/components/wallet/NoWallet";
import { useTransactions } from "@/hooks/useWalletData";
import { USE_MOCK } from "@/services/api/client";
import { sampleTransactions } from "@/data/mock/sampleTransactions";
import { asArray } from "@/lib/arrays";
import { cn } from "@/lib/cn";

const types = [["all", "All"], ["send", "Sent"], ["receive", "Received"], ["swap", "Swapped"], ["contract", "Contract"]];
const statuses = [["all", "Any status"], ["success", "Successful"], ["pending", "Pending"], ["failed", "Failed"]];

function Tabs({ items, value, onChange }) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1 text-xs">
      {items.map(([id, label]) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={cn(
            "h-8 shrink-0 rounded-lg px-3 font-medium transition-colors",
            value === id ? "bg-accent text-black" : "text-muted hover:text-ink"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default function TransactionsPage() {
  const txs = useTransactions();
  const [useSample, setUseSample] = useState(false);
  const [type, setType] = useState("all");
  const [state, setState] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const real = asArray(txs.data);
  const isSample = real.length === 0 && useSample;
  const all = isSample ? sampleTransactions : real;

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter(
      (t) =>
        (type === "all" || t.type === type) &&
        (state === "all" || t.status === state) &&
        (!q || [t.title, t.network, t.hash].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [all, type, state, query]);

  const selected = all.find((t) => t.id === selectedId) ?? null;

  if (txs.loading) return <Card><RowSkeletons rows={5} /></Card>;
  if (txs.noWallet) return <NoWallet message="Your transactions appear here once you have a wallet." />;
  if (txs.error) return <Card><ErrorNotice onRetry={txs.reload} /></Card>;

  if (all.length === 0) {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <h2 className="text-lg font-semibold">No transactions yet</h2>
        <p className="mt-2 text-sm text-muted">
          {USE_MOCK
            ? "Transaction history appears once the backend is connected."
            : "Nothing in about the last 25 days on this network."}
        </p>
        {USE_MOCK && (
          <Button onClick={() => setUseSample(true)} variant="secondary" className="mt-5 w-full">
            <FlaskConical size={15} /> Preview with sample data
          </Button>
        )}
      </Card>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4">
      {isSample && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-warning">
          <span>Sample data. These are not your transactions.</span>
          <button onClick={() => { setUseSample(false); setSelectedId(null); }} className="font-semibold underline">
            Hide sample
          </button>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:border-accent">
          <Search size={15} className="shrink-0 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, network or hash"
            className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
          />
        </div>
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <Tabs items={types} value={type} onChange={setType} />
          <Tabs items={statuses} value={state} onChange={setState} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className={cn("lg:col-span-3", selected && "hidden lg:block")}>
          {list.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted">No transactions match these filters.</p>
          ) : (
            <div className="divide-y divide-line">
              {list.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className={cn("block w-full text-left hover:bg-elevated", t.id === selectedId && "bg-elevated")}
                >
                  <TransactionRow tx={t} />
                </button>
              ))}
            </div>
          )}
        </Card>

        <div className={cn("lg:col-span-2", !selected && "hidden lg:block")}>
          {selected ? (
            <TransactionDetails tx={selected} sample={isSample} onBack={() => setSelectedId(null)} />
          ) : (
            <Card className="p-8 text-center text-sm text-muted">
              Select a transaction to see its details and an AI explanation.
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}