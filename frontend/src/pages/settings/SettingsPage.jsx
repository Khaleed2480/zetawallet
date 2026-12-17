import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Copy } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { useWallet } from "@/hooks/useWallet";
import NetworkBadge from "@/components/wallet/NetworkBadge";
import BackupSection from "./BackupSection";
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

export default function SettingsPage() {
  const navigate = useNavigate();
  const { account, address, networks, network, setNetwork, disconnect, status, readOnly } = useWallet();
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
      {address && <Section title="Wallet">
        <div className="space-y-3 py-1">
          <p className="text-xs text-muted">{account?.name}, public address</p>
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0 break-all font-mono text-xs">{address}</span>
            <button onClick={copy} aria-label="Copy address" className="-m-2 grid h-10 w-10 shrink-0 place-items-center text-muted hover:text-ink">
              {copied ? <Check size={15} className="text-success" /> : <Copy size={15} />}
            </button>
          </div>
        </div>
      </Section>}

      {status === "connected" && !readOnly && <Section title="Backup and password"><BackupSection /></Section>}

      <Section title="Network">
        {networks.map((n) => (
          <div key={n.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <p className="min-w-0 text-sm">
              <NetworkBadge network={n} short className="mr-2" />
              {n.name}
            </p>
            {network?.id === n.id ? (
              <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">Active</span>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => setNetwork(n)}>Select</Button>
            )}
          </div>
        ))}
        <p className="pt-3 text-xs text-muted">Mainnet uses real GNOT. Testnet coins have no real value.</p>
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

      {status === "connected" && <Card className="border-danger/30 p-5">
        <h2 className="text-sm font-semibold text-danger">Lock wallet</h2>
        <p className="mt-1 text-xs text-muted">You need your password to open it again. It also locks by itself after 15 idle minutes.</p>
        <Button variant="danger" size="sm" className="mt-3" onClick={() => setConfirm(true)}>Lock now</Button>
      </Card>}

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
