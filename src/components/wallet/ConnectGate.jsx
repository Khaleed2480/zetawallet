import { Wallet } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useWallet } from "@/hooks/useWallet";

export default function ConnectGate() {
  const { status, connect, error } = useWallet();

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-md space-y-3">
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  return (
    <Card className="mx-auto mt-10 max-w-md p-8 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-accent/10 text-accent">
        <Wallet size={22} />
      </div>
      <h2 className="mt-4 text-lg font-semibold">Connect your wallet</h2>
      <p className="mt-2 text-sm text-muted">
        ZetaWallet reads your public address and balances. Your wallet signs everything, and the AI never signs for you.
      </p>
      <Button onClick={connect} className="mt-6 w-full" size="lg">Connect wallet</Button>

      {error === "NO_PROVIDER" && (
        <p className="mt-4 text-xs text-warning">
          No wallet found in this browser. Install MetaMask, then reload this page.
        </p>
      )}
      {error === "REJECTED" && (
        <p className="mt-4 text-xs text-muted">The connection request was cancelled. Try again when you're ready.</p>
      )}
    </Card>
  );
}
