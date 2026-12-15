import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowDownLeft, Repeat, Sparkles } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const actions = [
  { label: "Send", to: "/app/send-receive", icon: ArrowUpRight, primary: true },
  { label: "Receive", to: "/app/send-receive", icon: ArrowDownLeft },
  { label: "Swap", to: "/app/swap", icon: Repeat },
  { label: "Ask AI", to: "/app/assistant", icon: Sparkles },
];

export default function QuickActions({ compact = false }) {
  if (compact) {
    return (
      <div className="grid grid-cols-4 gap-2">
        {actions.map(({ label, to, icon: Icon, primary }) => (
          <Link
            key={label}
            to={to}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-xl border py-2.5 text-[11px] font-medium transition-colors",
              primary
                ? "border-accent bg-accent text-black hover:bg-accent-2"
                : "border-line bg-card text-ink hover:bg-elevated"
            )}
          >
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map(({ label, to, icon: Icon, primary }) => (
        <Button key={label} as={Link} to={to} variant={primary ? "primary" : "secondary"} size="sm">
          <Icon size={14} />
          {label}
        </Button>
      ))}
    </div>
  );
}