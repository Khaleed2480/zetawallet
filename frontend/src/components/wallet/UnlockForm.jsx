import { useState } from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import Button from "@/components/ui/Button";
import PasswordInput from "@/components/ui/PasswordInput";
import { useWallet } from "@/hooks/useWallet";
import { shortAddress } from "@/lib/format";

export default function UnlockForm({ onDone }) {
  const { unlock, address } = useWallet();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await unlock(password);
      onDone?.();
    } catch {
      setError("Wrong password. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-accent/10 text-accent">
        <Lock size={22} />
      </div>
      <h2 className="text-center text-lg font-semibold">Unlock Zetora Wallet</h2>
      {address && <p className="text-center font-mono text-xs text-muted">{shortAddress(address)}</p>}
      <PasswordInput
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        autoFocus
      />
      {error && <p className="text-xs text-danger">{error}</p>}
      <Button type="submit" disabled={busy || !password} className="w-full" size="lg">
        {busy ? "Unlocking…" : "Unlock"}
      </Button>
      <p className="text-center text-[11px] text-muted">
        Forgot your password? <Link to="/onboarding/import" className="text-accent hover:underline">Restore with your recovery phrase</Link>
      </p>
    </form>
  );
}