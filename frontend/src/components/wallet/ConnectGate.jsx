import { Link } from "react-router-dom";
import { KeyRound, Download } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { Skeleton } from "@/components/ui/Skeleton";
import UnlockForm from "./UnlockForm";
import { useWallet } from "@/hooks/useWallet";

export default function ConnectGate({ fullScreen = false }) {
  const { status } = useWallet();

  const body =
    status === "loading" ? (
      <Skeleton className="h-40 w-full" />
    ) : status === "locked" ? (
      <UnlockForm />
    ) : (
      <div className="space-y-3 text-center">
        <h2 className="text-lg font-semibold">Welcome to Zetora Wallet</h2>
        <p className="text-sm text-muted">Create a wallet to get started. Your keys stay encrypted on this device.</p>
        <Button as={Link} to="/onboarding/create" className="w-full" size="lg">
          <KeyRound size={16} /> Create wallet
        </Button>
        <Button as={Link} to="/onboarding/import" variant="secondary" className="w-full" size="lg">
          <Download size={16} /> Import wallet
        </Button>
        <p className="text-[11px] text-warning">New software, not audited. Keep only small amounts in it.</p>
      </div>
    );

  if (!fullScreen) {
    return <Card className="mx-auto mt-6 max-w-md p-6">{body}</Card>;
  }

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center overflow-y-auto bg-bg px-6 py-10">
      <div className="absolute right-3 top-3"><ThemeToggle /></div>
      <div className="w-full max-w-sm space-y-10">
        <div className="flex justify-center"><Logo size={56} /></div>
        {body}
      </div>
    </div>
  );
}