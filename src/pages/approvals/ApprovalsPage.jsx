import { useState } from "react";
import { FlaskConical, CircleCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ErrorNotice from "@/components/ui/ErrorNotice";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { RowSkeletons } from "@/components/ui/Skeleton";
import ApprovalCard from "@/components/security/ApprovalCard";
import { useApprovals } from "@/hooks/useApprovals";
import { useWallet } from "@/hooks/useWallet";
import { sendRevoke } from "@/services/wallet/walletProvider";
import { sampleApprovals } from "@/data/mock/sampleSecurity";
import { USE_MOCK } from "@/services/api/client";
import { asArray } from "@/lib/arrays";
import { shortAddress } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function ApprovalsPage() {
  const { address } = useWallet();
  const approvals = useApprovals();
  const [useSample, setUseSample] = useState(false);
  const [onlyUnlimited, setOnlyUnlimited] = useState(false);
  const [target, setTarget] = useState(null);
  const [phase, setPhase] = useState("confirm"); // confirm | waiting | success | failed
  const [msg, setMsg] = useState("");
  const [hidden, setHidden] = useState([]);

  const real = asArray(approvals.data);
  const isSample = real.length === 0 && useSample;
  const all = (isSample ? sampleApprovals : real).filter((a) => !hidden.includes(a.id));
  const list = onlyUnlimited ? all.filter((a) => a.unlimited) : all;

  const close = () => { setTarget(null); setPhase("confirm"); setMsg(""); };

  const revoke = async () => {
    setPhase("waiting");
    try {
      await sendRevoke(address, target.tokenContract, target.spender);
      setHidden((h) => [...h, target.id]);
      setPhase("success");
    } catch (e) {
      console.error("Revoke failed:", e);
      setMsg(e?.code === 4001 ? "You rejected the request in your wallet. Nothing changed." : "The wallet could not send this transaction. Nothing changed.");
      setPhase("failed");
    }
  };

  if (approvals.loading) return <Card><RowSkeletons rows={3} /></Card>;
  if (approvals.error) return <Card><ErrorNotice onRetry={approvals.reload} /></Card>;

  if (all.length === 0 && !isSample && real.length === 0) {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <h2 className="text-lg font-semibold">No active permissions</h2>
        <p className="mt-2 text-sm text-muted">
          {USE_MOCK
            ? "Token allowances appear once the backend is connected."
            : "No contracts currently have permission to spend your tokens."}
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
    <div className="mx-auto w-full max-w-3xl space-y-4">
      {isSample && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-warning">
          <span>Sample data. These are not your permissions, and nothing can be revoked.</span>
          <button onClick={() => setUseSample(false)} className="font-semibold underline">Hide sample</button>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold">Active token allowances</h2>
          <p className="text-xs text-muted">Contracts that can move tokens from your wallet.</p>
        </div>
        <div className="flex rounded-xl border border-line bg-surface p-1 text-xs">
          {[[false, "All"], [true, "Unlimited only"]].map(([v, label]) => (
            <button
              key={label}
              onClick={() => setOnlyUnlimited(v)}
              className={cn("h-8 flex-1 rounded-lg px-3 font-medium sm:flex-none", onlyUnlimited === v ? "bg-accent text-black" : "text-muted hover:text-ink")}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted">Nothing matches this filter.</Card>
      ) : (
        <div className="space-y-3">
          {list.map((a) => <ApprovalCard key={a.id} approval={a} onRevoke={setTarget} />)}
        </div>
      )}

      <ConfirmationModal
        open={!!target}
        title={phase === "success" ? "Revoke submitted" : phase === "failed" ? "Not revoked" : "Revoke permission?"}
        confirmLabel={phase === "waiting" ? "Waiting for wallet…" : "Continue to wallet"}
        onConfirm={phase === "success" || phase === "failed" ? close : revoke}
        onCancel={close}
        busy={phase === "waiting"}
        confirmDisabled={isSample}
        danger
      >
        {target && phase === "confirm" && (
          <>
            <p>
              This stops <span className="font-medium text-ink">{target.spenderName ?? shortAddress(target.spender)}</span> from spending
              your {target.token} on {target.network}. It sends a transaction, so it costs a network fee.
            </p>
            <p className="mt-2">Make sure your wallet is on <span className="font-medium text-ink">{target.network}</span>. You approve in your wallet, not here.</p>
            {isSample && <p className="mt-2 text-warning">Sample data: revoking is disabled.</p>}
          </>
        )}
        {phase === "waiting" && <p>Open your wallet and approve or reject the request. Zetora Wallet cannot sign for you.</p>}
        {phase === "success" && (
          <p className="flex items-start gap-2"><CircleCheck size={16} className="mt-0.5 shrink-0 text-success" /> Your wallet sent it. The permission is removed once the transaction confirms.</p>
        )}
        {phase === "failed" && <p>{msg}</p>}
      </ConfirmationModal>
    </div>
  );
}