import { Link } from "react-router-dom";
import { TriangleAlert, ExternalLink } from "lucide-react";
import PortfolioChart from "@/components/wallet/PortfolioChart";
import QuickActions from "@/components/wallet/QuickActions";
import TokenRow from "@/components/wallet/TokenRow";
import TransactionRow from "@/components/transactions/TransactionRow";
import NetworkSelector from "@/components/wallet/NetworkSelector";
import { Skeleton, RowSkeletons } from "@/components/ui/Skeleton";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { usePortfolio, useTokens, useTransactions, useAlerts } from "@/hooks/useWalletData";
import { usd } from "@/lib/format";

export default function PopupWalletPage() {
  const portfolio = usePortfolio();
  const tokens = useTokens();
  const txs = useTransactions();
  const alerts = useAlerts();

  const series = portfolio.data?.["7D"];
  const total = series?.[series.length - 1].value;

  return (
    <div className="-m-4 space-y-4 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted">Total balance</p>
        <NetworkSelector />
      </div>

      <div>
        {portfolio.loading ? (
          <div className="space-y-3">
            <Skeleton className="h-9 w-40" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : portfolio.error ? (
          <ErrorNotice onRetry={portfolio.reload} />
        ) : (
          <>
            <p className="text-3xl font-semibold tracking-tight">{usd(total)}</p>
            <div className="mt-3">
              <PortfolioChart data={series} height={56} showLabels={false} />
            </div>
          </>
        )}
      </div>

      <QuickActions compact />

      {alerts.data?.length > 0 && (
        <Link
          to="/app/approvals"
          className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs text-warning"
        >
          <TriangleAlert size={14} className="mt-0.5 shrink-0" />
          <span>{alerts.data.length} permissions need review. Tap to inspect.</span>
        </Link>
      )}

      <section>
        <h2 className="mb-1 text-xs font-semibold text-muted">Assets</h2>
        <div className="-mx-4">
          {tokens.loading && <RowSkeletons rows={3} />}
          {tokens.error && <ErrorNotice onRetry={tokens.reload} />}
          <div className="divide-y divide-line">
            {tokens.data?.slice(0, 4).map((t) => <TokenRow key={t.symbol} token={t} />)}
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-xs font-semibold text-muted">Recent activity</h2>
        <div className="-mx-4">
          {txs.loading && <RowSkeletons rows={3} />}
          {txs.error && <ErrorNotice onRetry={txs.reload} />}
          <div className="divide-y divide-line">
            {txs.data?.slice(0, 3).map((tx) => <TransactionRow key={tx.id} tx={tx} compact />)}
          </div>
        </div>
      </section>

      <Link to="/app" className="flex items-center justify-center gap-2 rounded-xl border border-line py-2.5 text-xs text-muted hover:text-ink">
        <ExternalLink size={13} /> Expand to full dashboard
      </Link>
    </div>
  );
}