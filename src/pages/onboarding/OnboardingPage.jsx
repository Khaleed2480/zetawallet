import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Wallet, KeyRound, Download, Globe, CircleCheck } from "lucide-react";``
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useWallet } from "@/hooks/useWallet";

const messages = {
  NO_PROVIDER: ["text-warning", "No wallet found in this browser. Install MetaMask, then reload this page."],
  REJECTED: ["text-muted", "The connection request was cancelled. Try again when you're ready."],
  PENDING: ["text-warning", "A request is already waiting in your wallet. Open it and approve or reject, then try again."],
  FAILED: ["text-danger", "Something went wrong while connecting. Press F12 and check the Console."],
};

function Soon({ icon: Icon, title, text }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4 opacity-70">
      <Icon size={18} className="mt-0.5 shrink-0 text-muted" />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
          {title}
          <span className="rounded bg-elevated px-1.5 py-0.5 text-[10px] font-normal text-muted">Coming soon</span>
        </p>
        <p className="mt-1 text-xs text-muted">{text}</p>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { status, connect, connecting, error } = useWallet();
  const msg = error ? messages[error] : null;

  useEffect(() => {
    if (status === "connected") navigate("/app");
  }, [status, navigate]);

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome to ZetaWallet</h1>
        <p className="mt-2 text-sm text-muted">Choose how you want to get started.</p>
      </div>

      <Card className="p-5">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Wallet size={16} className="text-accent" /> Connect an existing wallet
        </p>
        <p className="mt-1 text-xs text-muted">
          Use a wallet you already own, such as MetaMask. Your keys stay in that wallet, and ZetaWallet only reads your
          public address and balances.
        </p>
        <Button onClick={connect} disabled={connecting} className="mt-4 w-full" size="lg">
          {connecting ? "Waiting for your wallet…" : "Connect wallet"}
        </Button>
        {msg && <p className={`mt-3 text-xs ${msg[0]}`}>{msg[1]}</p>}
      </Card>

      <Card className="space-y-3 p-5">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <KeyRound size={16} className="text-accent" /> Create a ZetaWallet wallet
        </p>
        <p className="text-xs text-muted">
          A wallet created and held inside ZetaWallet. This needs audited key-management code from the wallet developer,
          so it is not available yet.
        </p>
        <Soon icon={KeyRound} title="Create new wallet" text="Generate a wallet inside the extension." />
        <Soon icon={Download} title="Import wallet" text="Bring an existing wallet into ZetaWallet." />
        <Soon icon={Globe} title="Continue with Google or X" text="Social sign-in through an embedded-wallet provider." />
      </Card>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted">
        <CircleCheck size={11} /> Never share your recovery phrase with anyone, including the AI.
      </p>
    </div>
  );
}