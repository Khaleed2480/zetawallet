import { useNavigate } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { useWallet } from "@/hooks/useWallet";
import { useSettings } from "@/hooks/useSettings";
import { shortAddress } from "@/lib/format";
import { cn } from "@/lib/cn";

function Toggle({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <span className="text-sm">{label}</span>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-accent" : "bg-elevated")}
      >
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all", checked ? "left-[22px]" : "left-0.5")} />
      </button>
    </div>
  );
}

export default function PopupSettingsPage() {
  const navigate = useNavigate();
  const { address, network } = useWallet();
  const [settings, set] = useSettings();

  return (
    <div className="-m-4 space-y-4 p-4">
      <div className="rounded-xl border border-line bg-card p-3 text-xs">
        <p className="text-muted">Connected wallet</p>
        <p className="mt-1 font-mono">{address ? shortAddress(address) : "—"}</p>
        <p className="mt-1 text-muted">{network?.name ?? "—"}</p>
      </div>

      <div className="divide-y divide-line">
        <Toggle label="Flag unlimited approvals" checked={settings.flagUnlimited} onChange={(v) => set("flagUnlimited", v)} />
        <Toggle label="Transaction updates" checked={settings.txNotifications} onChange={(v) => set("txNotifications", v)} />
        <Toggle label="Security alerts" checked={settings.securityNotifications} onChange={(v) => set("securityNotifications", v)} />
      </div>

      <button
        onClick={() => navigate("/app/settings")}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-line py-2.5 text-xs text-muted hover:text-ink"
      >
        <ExternalLink size={13} /> All settings
      </button>
    </div>
  );
}