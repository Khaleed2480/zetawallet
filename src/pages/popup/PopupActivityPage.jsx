import { useNavigate } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import TransactionRow from "@/components/transactions/TransactionRow";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import { useTransactions } from "@/hooks/useWalletData";

export default function PopupActivityPage() {
  const navigate = useNavigate();
  const txs = useTransactions();

  return (
    <div className="-m-4 space-y-3 p-4">
      <h2 className="text-sm font-semibold">Recent activity</h2>

      {txs.loading && <RowSkeletons rows={4} />}
      {txs.error && <ErrorNotice onRetry={txs.reload} />}
      {txs.data?.length === 0 && (
        <p className="rounded-xl border border-line bg-card p-4 text-center text-xs text-muted">
          No transactions yet. History appears once the backend is connected.
        </p>
      )}

      <div className="-mx-4 divide-y divide-line">
        {txs.data?.map((tx) => <TransactionRow key={tx.id} tx={tx} compact />)}
      </div>

      <button
        onClick={() => navigate("/app/transactions")}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-line py-2.5 text-xs text-muted hover:text-ink"
      >
        <ExternalLink size={13} /> Open full history
      </button>
    </div>
  );
}