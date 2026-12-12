import { useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import * as ks from "@/services/wallet/keystore";

const field = "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent";

export default function WalletTestPage() {
  const [mnemonic, setMnemonic] = useState("");
  const [password, setPassword] = useState("");
  const [log, setLog] = useState([]);
  const say = (m) => setLog((l) => [...l, m]);

  const run = (label, fn) => async () => {
    try {
      const out = await fn();
      say(`OK  ${label}${out ? `: ${out}` : ""}`);
    } catch (e) {
      say(`ERR ${label}: ${e.message}`);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-4 p-4">
      <p className="rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
        Developer test page. Testnet only. Never use a phrase that holds real funds. Delete this page before the demo.
      </p>

      <Card className="space-y-3 p-5">
        <Button onClick={run("generated phrase", async () => { const m = ks.generateMnemonic(); setMnemonic(m); return `${m.split(" ").length} words`; })}>
          1. Generate phrase
        </Button>
        <textarea value={mnemonic} onChange={(e) => setMnemonic(e.target.value)} rows={3} className={`${field} h-auto py-2 font-mono text-xs`} placeholder="Recovery phrase" />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} placeholder="Password (8+ characters)" />

        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" onClick={run("saved and unlocked", () => ks.saveWallet(mnemonic, password))}>2. Encrypt and save</Button>
          <Button variant="secondary" onClick={run("locked", async () => { ks.lock(); return `unlocked=${ks.isUnlocked()}`; })}>3. Lock</Button>
          <Button variant="secondary" onClick={run("unlocked", () => ks.unlock(password))}>4. Unlock</Button>
          <Button variant="secondary" onClick={run("stored address", async () => ks.getStoredAddress() ?? "none")}>5. Stored address</Button>
        </div>
        <Button variant="danger" onClick={run("deleted", async () => { ks.deleteWallet(); })}>Delete wallet from this device</Button>
      </Card>

      <Card className="p-4">
        <p className="text-xs font-semibold">Results</p>
        <pre className="mt-2 whitespace-pre-wrap break-all font-mono text-[11px] text-muted">{log.join("\n") || "Nothing yet."}</pre>
      </Card>
    </div>
  );
}