import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, TriangleAlert } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import PasswordInput from "@/components/ui/PasswordInput";
import { useWallet } from "@/hooks/useWallet";
import ReplaceWarning from "@/components/wallet/ReplaceWarning";
import { generateMnemonic, hasWallet } from "@/services/wallet/keystore";

const field = "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent";

function pickThree() {
  const s = new Set();
  while (s.size < 3) s.add(Math.floor(Math.random() * 24));
  return [...s].sort((a, b) => a - b);
}

function Step({ n }) {
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">Step {n} of 3</p>
      <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((i) => <span key={i} className={`h-1 rounded-full ${i <= n ? "bg-accent" : "bg-elevated"}`} />)}
      </div>
    </div>
  );
}

// A rough guide only. Length matters most.
function strengthOf(password) {
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((kind) => kind.test(password)).length;
  if (/^(.)\1+$/.test(password) || /password|12345|qwerty/i.test(password)) return ["Easy to guess", "text-danger"];
  if (password.length >= 14 || (password.length >= 11 && kinds >= 3)) return ["Strong", "text-success"];
  if (password.length >= 10 || kinds >= 3) return ["Okay. Longer is better", "text-warning"];
  return ["Weak. Add more characters", "text-danger"];
}

export default function CreateWalletPage() {
  const navigate = useNavigate();
  const { saveWallet } = useWallet();
  const [step, setStep] = useState("password"); // password | phrase | verify
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [phrase] = useState(() => generateMnemonic());
  const [revealed, setRevealed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [check] = useState(pickThree);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [existing] = useState(hasWallet);
  const [replace, setReplace] = useState(false);

  const words = phrase.split(" ");

  const finish = async () => {
    const ok = check.every((i) => (answers[i] ?? "").trim().toLowerCase() === words[i]);
    if (!ok) return setError("Those words don't match. Check your written copy.");
    setBusy(true);
    try {
      await saveWallet(phrase, password, { replace: existing && replace });
      navigate("/app");
    } catch {
      setError("Could not create the wallet. Try again.");
      setBusy(false);
    }
  };

  if (step === "password") {
    const weak = password.length > 0 && password.length < 8;
    const mismatch = confirm.length > 0 && confirm !== password;
    return (
      <Card className="space-y-3 p-5">
        <Step n={1} />
        <h1 className="text-lg font-semibold">Create your wallet</h1>
        <p className="text-xs text-muted">This password unlocks the wallet on this device. It cannot be recovered, so choose one you will remember.</p>
        {existing && <ReplaceWarning agreed={replace} onChange={setReplace} />}
        <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (8+ characters)" />
        {weak && <p className="text-xs text-danger">Use at least 8 characters.</p>}
        {password.length >= 8 && <p className={`text-xs ${strengthOf(password)[1]}`}>{strengthOf(password)[0]}</p>}
        <PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm password" />
        {mismatch && <p className="text-xs text-danger">Passwords don't match.</p>}
        <Button className="w-full" size="lg" disabled={password.length < 8 || password !== confirm || (existing && !replace)} onClick={() => setStep("phrase")}>
          Continue
        </Button>
        <p className="text-center text-xs text-warning">New software, not audited. Keep only small amounts in it.</p>
      </Card>
    );
  }

  if (step === "phrase") {
    return (
      <Card className="space-y-3 p-5">
        <Step n={2} />
        <h1 className="text-lg font-semibold">Your recovery phrase</h1>
        <div className="flex gap-2 rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
          <TriangleAlert size={14} className="mt-0.5 shrink-0" />
          <p>Write these 24 words on paper, in order. Anyone with them controls your wallet. We cannot recover them for you. Never share them, including with the AI.</p>
        </div>

        <div className="relative">
          <ol className={`grid grid-cols-2 gap-2 rounded-xl bg-surface p-3 text-xs sm:grid-cols-3 ${revealed ? "" : "select-none blur-md"}`}>
            {words.map((w, i) => (
              <li key={i} className="font-mono"><span className="mr-1 text-muted">{i + 1}.</span>{w}</li>
            ))}
          </ol>
          {!revealed && (
            <button onClick={() => setRevealed(true)} className="absolute inset-0 flex items-center justify-center gap-2 text-sm font-medium">
              <Eye size={16} /> Tap to reveal
            </button>
          )}
        </div>

        <label className="flex items-start gap-2 text-xs text-muted">
          <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} className="mt-0.5" />
          I wrote the phrase down and stored it somewhere safe.
        </label>
        <Button className="w-full" size="lg" disabled={!revealed || !saved} onClick={() => setStep("verify")}>
          Continue
        </Button>
      </Card>
    );
  }

  return (
    <Card className="space-y-3 p-5">
      <Step n={3} />
        <h1 className="text-lg font-semibold">Confirm your phrase</h1>
      <p className="text-xs text-muted">Enter these words from your written copy.</p>
      {check.map((i) => (
        <input
          key={i}
          value={answers[i] ?? ""}
          onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
          placeholder={`Word #${i + 1}`}
          autoComplete="off"
          spellCheck={false}
          className={field}
        />
      ))}
      {error && <p className="text-xs text-danger">{error}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="secondary" onClick={() => setStep("phrase")}>Back</Button>
        <Button onClick={finish} disabled={busy}>{busy ? "Creating…" : "Create wallet"}</Button>
      </div>
    </Card>
  );
}