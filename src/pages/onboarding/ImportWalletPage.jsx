import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { TriangleAlert } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import PasswordInput from "@/components/ui/PasswordInput";
import { useWallet } from "@/hooks/useWallet";
import { hasWallet, validateMnemonic } from "@/services/wallet/keystore";
import { homeRoute } from "@/lib/extension";

const field = "w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent";

export default function ImportWalletPage() {
  const navigate = useNavigate();
  const { saveWallet } = useWallet();
  const [phrase, setPhrase] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError("");
    if (!(await validateMnemonic(phrase))) {
      setError("That recovery phrase isn't valid. Check the words and their order.");
      return setBusy(false);
    }
    try {
      await saveWallet(phrase, password);
      navigate(homeRoute());
    } catch {
      setError("Could not import the wallet. Try again.");
      setBusy(false);
    }
  };

  return (
    <Card className="space-y-3 p-5">
      <h1 className="text-lg font-semibold">Import a wallet</h1>
      <p className="text-xs text-muted">Enter your recovery phrase and choose a password for this device.</p>

      {hasWallet() && (
        <div className="flex gap-2 rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
          <TriangleAlert size={14} className="mt-0.5 shrink-0" />
          <p>A wallet already exists on this device. Importing replaces it. Make sure you have its recovery phrase.</p>
        </div>
      )}

      <textarea
        value={phrase}
        onChange={(e) => setPhrase(e.target.value)}
        rows={3}
        placeholder="Recovery phrase (24 words)"
        autoComplete="off"
        spellCheck={false}
        className={`${field} py-2 font-mono`}
      />
      <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password (8+ characters)" />
      {error && <p className="text-xs text-danger">{error}</p>}
      <Button className="w-full" size="lg" disabled={busy || password.length < 8 || !phrase.trim()} onClick={submit}>
        {busy ? "Importing…" : "Import wallet"}
      </Button>
      <p className="text-center text-[11px] text-warning">New software, not audited. Keep only small amounts in it.</p>
    </Card>
  );
}