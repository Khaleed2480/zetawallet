import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RiskIndicator from "@/components/ui/RiskIndicator";
import { shortAddress } from "@/lib/format";

export default function ApprovalCard({ approval: a, onRevoke }) {
  const navigate = useNavigate();

  const ask = () =>
    navigate("/app/assistant", {
      state: { prompt: `Explain this token allowance: ${a.token} approved for ${a.spenderName ?? shortAddress(a.spender)} on ${a.network}` },
    });

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            {a.token} · {a.spenderName ?? "Unknown contract"}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {a.network} · <span className="font-mono">{shortAddress(a.spender)}</span> · {a.verified ? "Verified source" : "Unverified source"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {a.unlimited && (
            <span className="rounded-full bg-danger/10 px-2.5 py-1 text-xs font-medium text-danger">Unlimited</span>
          )}
          <RiskIndicator level={a.risk?.level ?? "review"} />
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <div><dt className="text-muted">Allowance</dt><dd className="mt-0.5 font-mono">{a.unlimited ? "Unlimited" : a.amount}</dd></div>
        <div><dt className="text-muted">Granted</dt><dd className="mt-0.5">{a.grantedAt ?? "—"}</dd></div>
        <div><dt className="text-muted">Last used</dt><dd className="mt-0.5">{a.lastUsed ?? "—"}</dd></div>
      </dl>

      {a.risk?.note && (
        <p className="mt-3 rounded-xl bg-surface p-3 text-xs leading-relaxed text-muted">
          <span className="font-semibold text-accent">AI assessment: </span>
          {a.risk.note}
        </p>
      )}

      <div className="mt-3 grid gap-2 sm:flex sm:justify-end">
        <Button variant="secondary" size="sm" onClick={ask}><Sparkles size={13} /> Ask AI</Button>
        <Button variant="danger" size="sm" onClick={() => onRevoke(a)}>Revoke permission</Button>
      </div>
    </Card>
  );
}