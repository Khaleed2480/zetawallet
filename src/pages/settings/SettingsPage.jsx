import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Copy } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { useWallet } from "@/hooks/useWallet";
import { useSettings } from "@/hooks/useSettings";
import { cn } from "@/lib/cn";
import ConnectedSites from "@/components/wallet/ConnectedSites";
import ThemeToggle from "@/components/ui/ThemeToggle";

function Section({ title, children }) {
  return (
    <Card className="p-5">
      <h2 className="text-sm font-semibold">{title}</h2>
      <div className="mt-3 divide-y divide-line">{children}</div>
    </Card>
  );
}

function Toggle({ label, hint, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-sm">{label}</p>
        {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
      </div>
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

export default function SettingsPage() {
  const navigate = useNavigate();
  const { account, address, networks, network, setNetwork, disconnect } = useWallet();
  const [settings, set] = useSettings();
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <Section title="Wallet">
        <div className="space-y-3 py-1">
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-muted">Wallet</span>
            <span>{account?.name ?? "None"}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 break-all font-mono text-xs">{address}</span>
            <button onClick={copy} aria-label="Copy address" className="shrink-0 text-muted hover:text-ink">
              {copied ? <Check size={15} className="text-success" /> : <Copy size={15} />}
            </button>
          </div>
        </div>
      </Section>

      <Section title="Networks">
        {networks.map((n) => (
          <div key={n.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <p className="min-w-0 text-sm">
              <span className="mr-2 font-mono text-[10px] text-accent">{n.tag}</span>
              {n.name}
            </p>
            {network?.id === n.id ? (
              <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">Active</span>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => setNetwork(n)}>Select</Button>
            )}
          </div>
        ))}
        <p className="pt-3 text-[11px] text-muted">Mainnet uses real GNOT. Testnet coins have no real value.</p>
      </Section>

      <Section title="Notifications">
        <Toggle label="Transaction updates" checked={settings.txNotifications} onChange={(v) => set("txNotifications", v)} />
        <Toggle label="Security alerts" checked={settings.securityNotifications} onChange={(v) => set("securityNotifications", v)} />
        <Toggle label="AI observations" checked={settings.aiNotifications} onChange={(v) => set("aiNotifications", v)} />
      </Section>

         <Section title="Appearance">
            <div className="flex items-center justify-between gap-3 py-1 text-sm">
               <span>Light or dark theme</span>
               <ThemeToggle />
            </div>
        </Section>

      <Section title="Connected sites">
        <ConnectedSites />
      </Section>

      <Card className="border-danger/30 p-5">
        <h2 className="text-sm font-semibold text-danger">Lock wallet</h2>
        <p className="mt-1 text-xs text-muted">You need your password to open it again. It also locks by itself after 15 idle minutes.</p>
        <Button variant="danger" size="sm" className="mt-3" onClick={() => setConfirm(true)}>Lock now</Button>
      </Card>

      <ConfirmationModal
        open={confirm}
        title="Lock your wallet?"
        confirmLabel="Lock"
        danger
        onCancel={() => setConfirm(false)}
        onConfirm={async () => {
          await disconnect();
          setConfirm(false);
          navigate("/app");
        }}
      >
        <p>Your wallet stays on this device. No funds are affected.</p>
      </ConfirmationModal>
    </div>
  );
}