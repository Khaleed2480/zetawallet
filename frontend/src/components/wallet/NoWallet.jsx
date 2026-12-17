import { Link } from "react-router-dom";
import Button from "@/components/ui/Button";
import UnlockForm from "./UnlockForm";
import { useWallet } from "@/hooks/useWallet";
import Card from "@/components/ui/Card";

export default function NoWallet({ message }) {
  const { status } = useWallet();
  if (status === "locked") return <Card className="mx-auto w-full max-w-md p-6"><UnlockForm /></Card>;
  return (
    <Card className="mx-auto w-full max-w-md p-8 text-center">
      <h2 className="text-lg font-semibold">No wallet yet</h2>
      <p className="mt-2 text-sm text-muted">{message}</p>
      <Button as={Link} to="/onboarding" className="mt-5 w-full">Create or import a wallet</Button>
    </Card>
  );
}
