import { Link } from "react-router-dom";
import { KeyRound, Download } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import UnlockForm from "./UnlockForm";
import { useWallet } from "@/hooks/useWallet";

export default function ConnectGate() {
  const { status } = useWallet();

  if (status === "loading") {
    return <div className="mx-auto max-w-md"><Skeleton className="h-40 w-full" /></div>;
  }

  return (
    <Card className="mx-auto mt-6 max-w-md p-6">
      {status === "locked" ? (
        <UnlockForm />
      ) : (
        <div className="space-y-3 text-center">
          <h2 className="text-lg font-semibold">Welcome to ZetaWallet</h2>
          <p className="text-sm text-muted">Create a wallet to get started. Your keys stay encrypted on this device.</p>
          <Button as={Link} to="/onboarding/create" className="w-full" size="lg">
            <KeyRound size={16} /> Create wallet
          </Button>
          <Button as={Link} to="/onboarding/import" variant="secondary" className="w-full" size="lg">
            <Download size={16} /> Import wallet
          </Button>
          <p className="text-[11px] text-warning">Testnet only. Do not use with real funds.</p>
        </div>
      )}
    </Card>
  );
}