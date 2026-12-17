import { Link, useNavigate } from "react-router-dom";
import Card from "@/components/ui/Card";
import { RowSkeletons } from "@/components/ui/Skeleton";
import ErrorNotice from "@/components/ui/ErrorNotice";
import BalanceCard from "@/components/wallet/BalanceCard";
import AssetDistribution from "@/components/wallet/AssetDistribution";
import TokenRow from "@/components/wallet/TokenRow";
import TransactionRow from "@/components/transactions/TransactionRow";
import AIInsightsCard from "@/components/ai/AIInsightsCard";
import { useTokens, useTransactions } from "@/hooks/useWalletData";

export default function DashboardPage() {
  const navigate = useNavigate();
  const tokens = useTokens();
  const txs = useTransactions();

  const explain = (tx) =>
    navigate("/app/assistant", { state: { prompt: `Explain my transaction: ${tx.title}`, hash: tx.hash } });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="grid gap-6 lg:grid-cols-3 *:min-w-0">
        <div className="lg:col-span-2">
          <BalanceCard />
        </div>
        <AIInsightsCard />
      </div>

      <div className="grid gap-6 lg:grid-cols-2 *:min-w-0">
        <Card>
          <div className="flex items-center justify-between p-4 pb-0">
            <h2 className="text-sm font-semibold">Token balances</h2>
            <Link to="/app/assets" className="text-xs text-accent hover:underline">
              All assets{tokens.data ? ` (${tokens.data.length})` : ""}
            </Link>
          </div>
          {tokens.loading && <RowSkeletons rows={5} />}
          {tokens.noWallet && <p className="p-6 text-center text-sm text-muted">Your tokens will appear here.</p>}
          {tokens.error && <ErrorNotice onRetry={tokens.reload} />}
          {tokens.data && (
            <>
              <div className="p-4"><AssetDistribution tokens={tokens.data} /></div>
              <div className="divide-y divide-line border-t border-line">
                {tokens.data.map((t) => <TokenRow key={t.symbol} token={t} />)}
              </div>
            </>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between p-4">
            <h2 className="text-sm font-semibold">Recent activity</h2>
            <Link to="/app/transactions" className="text-xs text-accent hover:underline">View all</Link>
          </div>
          <div className="border-t border-line">
            {txs.loading && <RowSkeletons rows={5} />}
            {txs.noWallet && <p className="p-6 text-center text-sm text-muted">Your transactions will appear here.</p>}
            {txs.error && <ErrorNotice onRetry={txs.reload} />}
            {txs.data?.length === 0 && <p className="p-6 text-center text-sm text-muted">No transactions yet on this network.</p>}
            <div className="divide-y divide-line">
              {txs.data?.map((tx) => <TransactionRow key={tx.id} tx={tx} onExplain={explain} />)}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}