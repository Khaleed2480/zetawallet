import { useState } from "react";
import { Loader2 } from "lucide-react";
import Card from "@/components/ui/Card";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import ApprovalCard from "@/components/security/ApprovalCard";
import TransactionReview from "@/components/wallet/TransactionReview";
import { useApprovals } from "@/hooks/useApprovals";

export default function ApprovalsPage() {
  const approvals = useApprovals();
  const [target, setTarget] = useState(null);

  if (approvals.loading) return <Card className="mx-auto w-full max-w-xl"><RowSkeletons rows={3} /></Card>;
  if (approvals.error && !approvals.data) return <Card><ErrorNotice onRetry={approvals.reload} /></Card>;

  if (target) {
    return (
      <div className="mx-auto max-w-xl">
        <TransactionReview
          title={`Stop access to your ${target.token}`}
          messages={target.revoke}
          onCancel={() => setTarget(null)}
          onDone={() => { setTarget(null); approvals.reload(); }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-xl space-y-4">
      <div>
        <h2 className="text-base font-semibold">Who can spend your tokens</h2>
        <p className="text-xs text-muted">Found from approvals you gave directly. One given inside another app may not be listed.</p>
      </div>
      {approvals.checking && <p className="flex items-center gap-2 text-xs text-muted" role="status"><Loader2 size={13} className="animate-spin text-accent" /> Still checking older activity. This is slow only the first time.</p>}
      {approvals.error && <ErrorNotice message="Could not check older activity, so this list may be incomplete." onRetry={approvals.reload} />}
      {approvals.data.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted">{approvals.checking || approvals.error ? "Nothing found so far." : "No app can spend your tokens right now."}</Card>
      ) : (
        approvals.data.map((a) => <ApprovalCard key={a.id} approval={a} onRevoke={setTarget} />)
      )}
    </div>
  );
}
