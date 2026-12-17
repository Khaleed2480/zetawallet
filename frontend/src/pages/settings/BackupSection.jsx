import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "@/components/ui/Button";
import PasswordInput from "@/components/ui/PasswordInput";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { useWallet } from "@/hooks/useWallet";
import { changePassword, readPhrase } from "@/services/wallet/keystore";

const SHOW_FOR = 60_000;

function Row({ title, detail, open, onToggle, action, children }) {
  return (
    <div className="py-3 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm">{title}</p>
          <p className="text-xs text-muted">{detail}</p>
        </div>
        <Button size="sm" variant="secondary" className="shrink-0" onClick={onToggle} aria-expanded={open}>{open ? "Close" : action}</Button>
      </div>
      {open && <div className="mt-3 space-y-3 rounded-xl bg-surface p-3">{children}</div>}
    </div>
  );
}

// The phrase stays in this component only, and hides itself after a minute.
function Phrase() {
  const [password, setPassword] = useState("");
  const [words, setWords] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!words) return;
    const timer = setTimeout(() => setWords(null), SHOW_FOR);
    return () => clearTimeout(timer);
  }, [words]);

  const show = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      setWords((await readPhrase(password)).trim().split(/\s+/));
    } catch {
      setError("Wrong password. Try again.");
    }
    setPassword("");
    setBusy(false);
  };

  if (words) {
    return (
      <>
        <p className="text-xs text-danger">Anyone who sees these words can take your money. Write them on paper. They hide in one minute.</p>
        <ol className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
          {words.map((word, i) => <li key={i} className="font-mono"><span className="mr-1 text-muted">{i + 1}.</span>{word}</li>)}
        </ol>
        <Button size="sm" variant="secondary" onClick={() => setWords(null)}>Hide now</Button>
      </>
    );
  }
  return (
    <form onSubmit={show} className="space-y-3">
      <p className="text-xs text-muted">Make sure nobody can see your screen.</p>
      <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
      {error && <p className="text-xs text-danger" role="alert">{error}</p>}
      <Button type="submit" size="sm" disabled={busy || !password}>{busy ? "Checking…" : "Show my 24 words"}</Button>
    </form>
  );
}

function Password() {
  const [form, setForm] = useState({ current: "", next: "", again: "" });
  const [state, setState] = useState({});
  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const mismatch = form.again && form.again !== form.next;

  const save = async (event) => {
    event.preventDefault();
    setState({ busy: true });
    try {
      await changePassword(form.current, form.next);
      setForm({ current: "", next: "", again: "" });
      setState({ done: true });
    } catch (error) {
      setState({ error: error.message === "WRONG_PASSWORD" ? "Your current password is wrong." : "Could not change it. Nothing was changed." });
    }
  };

  return (
    <form onSubmit={save} className="space-y-3">
      <PasswordInput value={form.current} onChange={set("current")} placeholder="Current password" />
      <PasswordInput value={form.next} onChange={set("next")} placeholder="New password (8+ characters)" />
      <PasswordInput value={form.again} onChange={set("again")} placeholder="New password again" />
      {mismatch && <p className="text-xs text-danger">The new passwords do not match.</p>}
      {state.error && <p className="text-xs text-danger" role="alert">{state.error}</p>}
      {state.done && <p className="text-xs text-success" role="status">Password changed.</p>}
      <Button type="submit" size="sm" disabled={state.busy || !form.current || form.next.length < 8 || form.next !== form.again}>{state.busy ? "Saving…" : "Change password"}</Button>
    </form>
  );
}

export default function BackupSection() {
  const navigate = useNavigate();
  const { removeWallet } = useWallet();
  const [open, setOpen] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [sure, setSure] = useState(false);
  const toggle = (name) => () => setOpen(open === name ? null : name);

  return (
    <>
      <Row title="Recovery phrase" detail="The 24 words that restore your wallet." action="Show" open={open === "phrase"} onToggle={toggle("phrase")}><Phrase /></Row>
      <Row title="Password" detail="Unlocks this wallet on this device." action="Change" open={open === "password"} onToggle={toggle("password")}><Password /></Row>
      <div className="flex items-center justify-between gap-3 py-3 last:pb-0">
        <div className="min-w-0">
          <p className="text-sm">Remove wallet</p>
          <p className="text-xs text-muted">Deletes it from this device only.</p>
        </div>
        <Button size="sm" variant="danger" className="shrink-0" onClick={() => { setSure(false); setRemoving(true); }}>Remove</Button>
      </div>
      <ConfirmationModal open={removing} title="Remove this wallet?" confirmLabel="Remove for good" danger confirmDisabled={!sure} onCancel={() => setRemoving(false)} onConfirm={() => { removeWallet(); navigate("/onboarding"); }}>
        <p>Without your 24 words, nobody can bring it back, and you lose everything in it.</p>
        <label className="mt-3 flex items-start gap-2 text-ink">
          <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className="mt-1" />
          I have my 24 words written down.
        </label>
      </ConfirmationModal>
    </>
  );
}
