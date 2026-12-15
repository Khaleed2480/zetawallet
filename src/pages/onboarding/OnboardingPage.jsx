import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, Download, CircleCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import UnlockForm from "@/components/wallet/UnlockForm";
import { useWallet } from "@/hooks/useWallet";
import { homeRoute } from "@/lib/extension";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { status } = useWallet();

  useEffect(() => {
    if (status === "connected") navigate(homeRoute());
  }, [status, navigate]);

  if (status === "loading") return <Skeleton className="h-60 w-full" />;

  if (status === "locked") {
    return <Card className="p-6"><UnlockForm onDone={() => navigate(homeRoute())} /></Card>;
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome to Zetora Wallet</h1>
        <p className="mt-2 text-sm text-muted">Your wallet, created and kept on this device.</p>
      </div>

      <Card className="space-y-3 p-5">
        <Button as={Link} to="/onboarding/create" className="w-full" size="lg">
          <KeyRound size={16} /> Create a new wallet
        </Button>
        <Button as={Link} to="/onboarding/import" variant="secondary" className="w-full" size="lg">
          <Download size={16} /> Import with a recovery phrase
        </Button>
        <p className="text-center text-[11px] text-warning">New software, not audited. Keep only small amounts in it.</p>
      </Card>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted">
        <CircleCheck size={11} /> Never share your recovery phrase with anyone, including the AI.
      </p>
    </div>
  );
}