import { ArrowUpRight, ArrowDownLeft, Repeat, FileCode2, CircleCheck, Clock, CircleX } from "lucide-react";
import { cn } from "@/lib/cn";

const typeIcon = { send: ArrowUpRight, receive: ArrowDownLeft, swap: Repeat, contract: FileCode2 };

const statusMap = {
  success: { label: "Successful", icon: CircleCheck, cls: "text-success" },
  pending: { label: "Pending", icon: Clock, cls: "text-warning" },
  failed: { label: "Failed", icon: CircleX, cls: "text-danger" },
};

export default function TransactionRow({ tx, onExplain, compact = false }) {
  const Icon = typeIcon[tx.type];
  const status = statusMap[tx.status];
  const StatusIcon = status.icon;

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-elevated text-muted">
        <Icon size={16} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{tx.title}</p>
        <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted">
          {tx.network} · {tx.time} ·
          <span className={cn("inline-flex items-center gap-1", status.cls)}>
            <StatusIcon size={11} /> {status.label}
          </span>
        </p>
      </div>
      {!compact && (
        <div className="hidden text-right sm:block">
          <p className="font-mono text-xs">{tx.amount}</p>
          <p className="font-mono text-[11px] text-muted">Gas {tx.fee}</p>
        </div>
      )}
      {!compact && onExplain && (
        <button
          onClick={() => onExplain(tx)}
          className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium hover:border-accent hover:text-accent"
        >
          Explain
        </button>
      )}
    </div>
  );
}