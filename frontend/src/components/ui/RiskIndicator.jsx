import { Info, ShieldCheck, TriangleAlert, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/cn";

const levels = {
  low: { label: "No issues detected", icon: ShieldCheck, cls: "text-success bg-success/10" },
  unrated: { label: "Not rated yet", icon: Info, cls: "text-muted bg-elevated" },
  review: { label: "Review advised", icon: TriangleAlert, cls: "text-warning bg-warning/10" },
  high: { label: "High risk", icon: ShieldAlert, cls: "text-danger bg-danger/10" },
};

export default function RiskIndicator({ level = "low", label, className }) {
  const { label: defaultLabel, icon: Icon, cls } = levels[level];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", cls, className)}>
      <Icon size={13} />
      {label ?? defaultLabel}
    </span>
  );
}