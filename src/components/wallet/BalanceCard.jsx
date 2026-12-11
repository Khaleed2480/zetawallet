import { useState } from "react";
import Card from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import ErrorNotice from "@/components/ui/ErrorNotice";
import PortfolioChart from "./PortfolioChart";
import QuickActions from "./QuickActions";
import { useTokens, usePortfolio } from "@/hooks/useWalletData";
import { totalValue } from "@/lib/portfolio";
import { usd, pct } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function BalanceCard() {
  const [range, setRange] = useState("7D");
  const tokens = useTokens();
  const history = usePortfolio();

  if (tokens.error) return <Card><ErrorNotice message="Could not read your balance." onRetry={tokens.reload} /></Card>;

  if (tokens.loading || !tokens.data) {
    return (
      <Card className="space-y-4 p-6">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-40 w-full" />
      </Card>
    );
  }

  const total = totalValue(tokens.data);
  const series = history.data?.[range] ?? [];
  const hasHistory = series.length > 1;
  const delta = hasHistory ? total - series[0].value : 0;
  const up = delta >= 0;

  return (
    <Card className="p-5 md:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-muted">Total portfolio value</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">{usd(total)}</p>
          {hasHistory && (
            <p className={cn("mt-1 font-mono text-xs", up ? "text-success" : "text-danger")}>
              {up ? "+" : "-"}{usd(Math.abs(delta))} ({pct((delta / series[0].value) * 100)}) over {range}
            </p>
          )}
        </div>

        {hasHistory && (
          <div className="flex rounded-lg border border-line bg-surface p-0.5 text-xs">
            {Object.keys(history.data).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={cn(
                  "rounded-md px-3 py-1 font-medium transition-colors",
                  range === r ? "bg-accent text-black" : "text-muted hover:text-ink"
                )}
              >
                {r}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5">
        {hasHistory ? (
          <PortfolioChart data={series} />
        ) : (
          <div className="grid h-40 place-items-center rounded-xl border border-dashed border-line text-center text-xs text-muted">
            Portfolio history appears once the backend is connected.
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-line pt-5">
        <QuickActions />
      </div>
    </Card>
  );
}
