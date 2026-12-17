import { ArrowLeft, Sparkles, CircleCheck, Clock, CircleX } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Markdown from "@/components/ai/Markdown";
import { explainTransaction } from "@/services/ai/explain";
import TxLink from "@/components/ui/TxLink";
import { cn } from "@/lib/cn";

const status = {
  success: { label: "Successful", icon: CircleCheck, cls: "text-success" },
  pending: { label: "Pending", icon: Clock, cls: "text-warning" },
  failed: { label: "Failed", icon: CircleX, cls: "text-danger" },
};

export default function TransactionDetails({ tx, onBack }) {
  const navigate = useNavigate();
  const st = status[tx.status];
  const StatusIcon = st.icon;

  const rows = [
    ["Status", <span key="s" className={cn("inline-flex items-center gap-1", st.cls)}><StatusIcon size={12} />{st.label}</span>],
    ["Network", tx.network],
    ["Amount", tx.amount],
    ["Network fee", tx.fee],
    ["From", tx.from],
    ["To", tx.to],
    ["Contract", tx.contract],
    ["Hash", tx.hash],
  ].filter(([, value]) => value && value !== "None");

  const ask = () =>
    navigate("/app/assistant", {
      state: { prompt: `Explain this transaction: ${tx.title} (${tx.amount} on ${tx.network})`, hash: tx.hash },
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
            <dd className="min-w-0 break-all text-right font-mono text-xs">{v}</dd>
          </div>
        ))}
      </dl>
      <TxLink hash={tx.hash} chainId={tx.chainId} className="mt-3 min-h-11" />

      <div className="mt-3 rounded-xl border border-line bg-surface p-3">
        <p className="text-xs font-semibold">In plain words</p>
        <div className="mt-1 text-sm leading-relaxed"><Markdown text={explainTransaction(tx).text} /></div>
      </div>

      <Button variant="secondary" onClick={ask} className="mt-4 w-full">
        <Sparkles size={15} /> Ask about this in chat
      </Button>
    </Card>
  );
}
