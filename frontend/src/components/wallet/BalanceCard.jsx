import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import ErrorNotice from "@/components/ui/ErrorNotice";
import PortfolioChart from "./PortfolioChart";
import QuickActions from "./QuickActions";
import { useTokens, usePortfolio } from "@/hooks/useWalletData";
import { totalValue, hasPrices } from "@/lib/portfolio";
import { useWallet } from "@/hooks/useWallet";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usd, num, pct } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function BalanceCard() {
  const [range, setRange] = useState("7D");
  const { network } = useWallet();
  const tokens = useTokens();
  const history = usePortfolio();
  const narrow = useMediaQuery("(max-width: 767px)");

  if (tokens.noWallet) {
    return (
      <Card className="p-5 md:p-6">
        <p className="text-2xl font-semibold tracking-tight">No wallet yet</p>
        <p className="mt-1 text-sm text-muted">Create one or import a recovery phrase to see your balance.</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Button as={Link} to="/onboarding/create">Create wallet</Button>
          <Button as={Link} to="/onboarding/import" variant="secondary">Import wallet</Button>
        </div>
      </Card>
    );
  }

  if (tokens.error) {
    return (
      <Card className="p-5 md:p-6">
        <p className="text-xs text-muted">Balance</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">Balance unavailable</p>
        <div className="mt-2">
          <ErrorNotice message="Could not load your balance." onRetry={tokens.reload} />
        </div>
        <div className="border-t border-line pt-5">
          <QuickActions compact={narrow} />
        </div>
      </Card>
    );
  }

  if (tokens.loading || !tokens.data) {
    return (
      <Card className="space-y-4 p-6">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-56" />
      </Card>
    );
  }

  const priced = hasPrices(tokens.data);
  const gnot = tokens.data.find((t) => t.symbol === "GNOT");
  const series = history.data?.[range] ?? [];
  const hasHistory = priced && series.length > 1 && series[0].value > 0;
  const total = totalValue(tokens.data);
  const delta = hasHistory ? total - series[0].value : 0;
  const up = delta >= 0;

  return (
    <Card className="p-5 md:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-muted">{priced ? "Total portfolio value" : "Balance"}</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">
            {priced ? usd(total) : `${num(gnot?.balance ?? 0)} GNOT`}
          </p>
          {gnot?.balanceState === "last_verified" && (
            <p className="mt-1 text-xs text-warning">
              Last verified{gnot.verifiedAt ? ` ${new Date(gnot.verifiedAt).toLocaleString()}` : ""}
            </p>
          )}
          {hasHistory && (
            <p className={cn("mt-1 font-mono text-xs", up ? "text-success" : "text-danger")}>
              {up ? "+" : "-"}{usd(Math.abs(delta))} ({pct((delta / series[0].value) * 100)}) over {range}
            </p>
          )}
        </div>

        {hasHistory && (
          <div className="flex rounded-lg border border-line bg-surface p-0.5 text-xs">
            {["7D", "30D"].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={cn("rounded-md px-3 py-1 font-medium transition-colors", range === r ? "bg-accent text-black" : "text-muted hover:text-ink")}
              >
                {r}
              </button>
            ))}
          </div>
        )}
      </div>

      {tokens.data.every((t) => t.units === 0n) && (
        <p className="mt-3 text-sm text-muted">This wallet is empty. Press Receive to get your address{network.faucet ? <>, or get free test coins at <a href={network.faucet} target="_blank" rel="noreferrer" className="text-accent hover:underline">faucet.gno.land</a></> : null}.</p>
      )}

      {hasHistory && <div className="mt-5"><PortfolioChart data={series} /></div>}

      <div className="mt-5 border-t border-line pt-5">
        <QuickActions compact={narrow} />
      </div>
    </Card>
  );
}