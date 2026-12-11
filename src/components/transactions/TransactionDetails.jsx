import { ArrowLeft, Sparkles, CircleCheck, Clock, CircleX } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RiskIndicator from "@/components/ui/RiskIndicator";
import { cn } from "@/lib/cn";

const status = {
  success: { label: "Successful", icon: CircleCheck, cls: "text-success" },
  pending: { label: "Pending", icon: Clock, cls: "text-warning" },
  failed: { label: "Failed", icon: CircleX, cls: "text-danger" },
};

export default function TransactionDetails({ tx, sample, onBack }) {
  const navigate = useNavigate();
  const st = status[tx.status];
  const StatusIcon = st.icon;

  const rows = [
    ["Status", <span key="s" className={cn("inline-flex items-center gap-1", st.cls)}><StatusIcon size={12} />{st.label}</span>],
    ["Network", tx.network],
    ["Amount", tx.amount],
    ["Gas fee", tx.fee],
    ["From", tx.from],
    ["To", tx.to],
    ["Contract", tx.contract],
    ["Hash", tx.hash],
  ];

  const ask = () =>
    navigate("/app/assistant", {
      state: { prompt: `Explain this transaction: ${tx.title} (${tx.amount} on ${tx.network})` },
    });

  return (
    <Card className="p-5">
      <button onClick={onBack} className="mb-3 flex items-center gap-1.5 text-xs text-muted hover:text-ink lg:hidden">
        <ArrowLeft size={14} /> Back to list
      </button>

      <h2 className="text-base font-semibold">{tx.title}</h2>
      <p className="text-xs text-muted">{tx.time}</p>

      <dl className="mt-4 space-y-2.5 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted">{k}</dt>
            <dd className="min-w-0 break-all text-right font-mono text-xs">{v ?? "—"}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 rounded-xl border border-line bg-surface p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold">
          <Sparkles size={13} className="text-accent" /> AI explanation
          {sample && <span className="rounded bg-elevated px-1.5 py-0.5 font-normal text-muted">Sample</span>}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          {tx.explanation ?? "No explanation yet. Ask the AI to explain this transaction in plain language."}
        </p>
      </div>

      {tx.risk && (
        <div className="mt-3 rounded-xl border border-line bg-surface p-3">
          <RiskIndicator level={tx.risk.level} />
          <p className="mt-2 text-xs leading-relaxed text-muted">{tx.risk.note}</p>
          <p className="mt-2 text-[11px] text-muted">
            This is an observation, not a guarantee. Always check the details yourself.
          </p>
        </div>
      )}

      <Button onClick={ask} className="mt-4 w-full">
        <Sparkles size={15} /> Ask AI to explain further
      </Button>
    </Card>
  );
}