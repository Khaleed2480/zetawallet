import { useState } from "react";
import { Bot } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Switch from "@/components/ui/Switch";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import NoWallet from "@/components/wallet/NoWallet";
import UnlockForm from "@/components/wallet/UnlockForm";
import TransactionReview from "@/components/wallet/TransactionReview";
import { useAsync } from "@/hooks/useAsync";
import { useWallet } from "@/hooks/useWallet";
import { getWallet } from "@/services/wallet/keystore";
import { aiWalletFor, createKeyMessage, newNonce, remainingOf, revokeKeyMessage } from "@/services/gno/session";
import { hourText, loadAiKey, pathsFor, saveSettings } from "@/services/ai/spending";
import { fromUnits, toUnits } from "@/services/gno/units";
import SpendingForm, { defaults, needsNewKey, problemWith } from "./SpendingForm";
import RiskDialog from "./RiskDialog";

function Status({ session, settings }) {
  const left = remainingOf(session);
  const percent = session.cap > 0n ? Number((left * 100n) / session.cap) : 0;
  const rows = [
    ["May do", [settings.canBuy && "Buy", settings.canSell && "Sell", settings.canSend && "Send GNOT"].filter(Boolean).join(", ")],
    ["Hours", settings.fromHour === settings.toHour ? "All day" : `${hourText(settings.fromHour)} to ${hourText(settings.toHour)}`],
    ["Ends", new Date(session.expiresAt * 1000).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })],
  ];
  return (
    <div className="mt-4 space-y-3 border-t border-line pt-4">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs text-muted">Left to spend</span>
        <span className="font-mono text-lg font-semibold">{fromUnits(left)} <span className="text-xs text-muted">of {fromUnits(session.cap)} GNOT</span></span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-elevated">
        <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${percent}%` }} />
      </div>
      <dl className="space-y-1.5 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4"><dt className="text-muted">{label}</dt><dd className="text-right">{value}</dd></div>
        ))}
      </dl>
    </div>
  );
}

export default function AiSpendingPage() {
  const { address, network, status, readOnly } = useWallet();
  const ready = status === "connected" && !readOnly;
  const ai = useAsync(() => loadAiKey({ network, address, wallet: getWallet() }), [network, address, ready], ready);
  const [form, setForm] = useState(null);
  const [asking, setAsking] = useState(false);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState(false);

  if (status === "none") return <NoWallet message="Create a wallet before you let the AI spend." />;
  if (readOnly) return <Card className="p-6 text-center text-sm text-muted">Preview mode cannot change AI spending.</Card>;
  if (status === "locked") return <Card className="mx-auto max-w-xl p-6"><UnlockForm /></Card>;
  if (!ready || ai.loading || (!ai.data && !ai.error)) return <Card><RowSkeletons rows={3} /></Card>;
  if (ai.error) return <Card><ErrorNotice message="The network did not answer." onRetry={ai.reload} /></Card>;

  const { settings, session, key } = ai.data;
  const on = !!session && !settings.paused && session.expiresAt * 1000 > Date.now();
  const current = form ?? { ...defaults, ...settings?.form };

  const finish = () => { setPending(null); setForm(null); ai.reload(); };
  const save = (next) => saveSettings(network, address, next);

  // Adds the new key and removes the old one in a single transaction.
  const turnOn = async () => {
    setAsking(false);
    setError(false);
    const { canBuy, canSell, canSend, fromHour, toHour } = current;
    if (on && !needsNewKey(current, settings.form)) {
      save({ ...settings, canSell, fromHour, toHour, form: current });
      return finish();
    }
    try {
      const nonce = newNonce();
      const next = await aiWalletFor(getWallet(), network, nonce);
      const create = await createKeyMessage(address, next, {
        cap: toUnits(current.cap),
        period: current.period,
        expiresAt: Math.floor(Date.now() / 1000) + current.days * 86_400,
        paths: pathsFor(current),
      });
      const messages = session ? [await revokeKeyMessage(address, key), create] : [create];
      const previous = session ? { ...settings, previous: null } : null;
      const record = { nonce, previous, canBuy, canSell, canSend, fromHour, toHour, form: current, paused: false };
      setPending({ title: session ? "Change AI spending" : "Turn on AI spending", messages, onSending: () => save(record) });
    } catch {
      setError(true);
    }
  };

  // The switch stops the AI on this device at once. Removing the key needs one more approval.
  const turnOff = async () => {
    save({ ...settings, paused: true });
    ai.reload();
    await remove();
  };

  const remove = async () => {
    setPending({
      title: "Turn off AI spending",
      messages: [await revokeKeyMessage(address, key)],
      onOutcome: (outcome) => outcome.status === "confirmed" && save(null),
    });
  };

  if (pending) {
    return (
      <div className="mx-auto max-w-xl">
        <TransactionReview {...pending} onCancel={finish} onDone={finish} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-xl space-y-4">
      <Card className="p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent"><Bot size={20} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold">AI can spend</h2>
            <p className="text-xs text-muted">{on ? `On for ${network.name}` : "Off. You approve every transaction."}</p>
          </div>
          <Switch label="AI can spend" checked={on} disabled={!on && !!problemWith(current)} onChange={(next) => (next ? setAsking(true) : turnOff())} />
        </div>
        {on && <Status session={session} settings={settings} />}
        {session && settings.paused && (
          <div className="mt-4 space-y-3 rounded-xl border border-warning/40 bg-warning/10 p-3">
            <p className="text-xs">This app will not spend, but the old AI key is still active on Gno.land. Remove it to finish turning it off.</p>
            <Button size="sm" variant="secondary" onClick={remove}>Remove the key</Button>
          </div>
        )}
      </Card>

      <SpendingForm form={current} onChange={setForm}>
        {on && form && <Button className="w-full" disabled={!!problemWith(form)} onClick={() => setAsking(true)}>Save changes</Button>}
      </SpendingForm>
      {error && <ErrorNotice message="That could not be prepared. Nothing was sent." onRetry={turnOn} />}

      <Card className="space-y-2 p-5 text-xs leading-relaxed text-muted">
        <p className="text-sm font-semibold text-ink">How it works</p>
        <p>Type a clear order in the AI chat, such as <span className="font-mono text-ink">Buy $1 of GNS</span> or <span className="font-mono text-ink">Sell it</span>. The AI checks it first. If anything looks wrong, it spends nothing and asks you.</p>
        <p>Gno.land enforces the GNOT limit, so nobody can go past it. The online AI service never gets the key and cannot start a payment.</p>
        <p>Gno.land cannot put a limit on selling, so it is off until you turn it on. Changing it or the hours is free.</p>
      </Card>

      {asking && <RiskDialog form={current} onAccept={turnOn} onCancel={() => setAsking(false)} />}
    </div>
  );
}
