import { useEffect, useState } from "react";
import { CircleCheck, CircleX, Info, Loader2, ShieldAlert, ShieldCheck, TriangleAlert } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import RiskIndicator from "@/components/ui/RiskIndicator";
import TxLink from "@/components/ui/TxLink";
import UnlockForm from "@/components/wallet/UnlockForm";
import { useWallet } from "@/hooks/useWallet";
import { reviewTransaction } from "@/services/safety/review";
import { describeMessage } from "@/services/safety/scan";
import { broadcast } from "@/services/gno/tx";
import { fromUnits } from "@/services/gno/units";
import { getWallet } from "@/services/wallet/keystore";
import { cn } from "@/lib/cn";
import { walletChanged } from "@/lib/liveStore";

const icons = { high: ShieldAlert, review: TriangleAlert, info: Info };
const tones = { high: "border-danger/40 bg-danger/10", review: "border-warning/40 bg-warning/10", info: "border-line bg-surface" };
const iconTones = { high: "text-danger", review: "text-warning", info: "text-muted" };

function Finding({ finding }) {
  const Icon = icons[finding.level];
  return (
    <li className={cn("flex gap-3 rounded-xl border p-3", tones[finding.level])}>
      <Icon size={16} className={cn("mt-0.5 shrink-0", iconTones[finding.level])} />
      <div className="min-w-0">
        <p className="text-sm font-semibold">{finding.title}</p>
        <p className="mt-0.5 break-words text-xs leading-relaxed text-muted">{finding.detail}</p>
      </div>
    </li>
  );
}

function Outcome({ outcome, network, onClose }) {
  const view = {
    confirmed: { icon: CircleCheck, tone: "text-success", title: "Confirmed", text: `Recorded on ${network.name} in block ${outcome.height}.` },
    failed: { icon: CircleX, tone: "text-danger", title: "It did not go through", text: `${outcome.reason ?? "The network rejected it."} A small fee may still have been charged.` },
    unknown: { icon: TriangleAlert, tone: "text-warning", title: "We lost the answer", text: "It may or may not have gone through. Check your transactions before you try again." },
  }[outcome.status];
  const Icon = view.icon;
  return (
    <Card className="p-6 text-center" role="status">
      <Icon size={32} className={cn("mx-auto", view.tone)} />
      <h2 className="mt-3 text-lg font-semibold">{view.title}</h2>
      <p className="mt-1 text-sm text-muted">{view.text}</p>
      <p className="mt-3 break-all rounded-lg bg-surface p-3 font-mono text-xs">{outcome.hash}</p>
      <TxLink hash={outcome.hash} chainId={network.id} className="mt-2 min-h-11" />
      <Button onClick={onClose} className="mt-4 w-full">Done</Button>
    </Card>
  );
}

// The one place where this wallet signs. Every transaction is tried and scanned before it can be approved.
export default function TransactionReview({ messages, memo = "", title = "Review before you approve", site = null, onSending, onOutcome, onCancel, onDone }) {
  const { address, network, status, readOnly } = useWallet();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ phase: "checking" });
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (status !== "connected" || readOnly) return;
    let current = true;
    setState({ phase: "checking" });
    setAccepted(false);
    reviewTransaction({ network, wallet: getWallet(), address, messages, memo, fromSite: !!site })
      .then((review) => current && setState({ phase: "ready", review }))
      .catch(() => current && setState({ phase: "offline" }));
    return () => {
      current = false;
    };
  }, [messages, memo, network, address, status, readOnly, site, attempt]);

  if (status !== "connected") return <Card className="p-6"><UnlockForm /></Card>;
  if (readOnly) return <Card className="p-6 text-center text-sm text-muted">Preview mode cannot sign.</Card>;
  if (state.phase === "done") return <Outcome outcome={state.outcome} network={network} onClose={() => onDone(state.outcome)} />;

  const approve = async () => {
    const { simulation } = state.review;
    setState({ phase: "sending", review: state.review });
    try {
      await onSending?.();
      const outcome = await broadcast({ network, wallet: getWallet(), messages, memo, gasWanted: simulation.gasWanted, fee: simulation.fee });
      setState({ phase: "done", outcome });
      onOutcome?.(outcome);
      walletChanged();
    } catch {
      setState({ phase: "offline" });
    }
  };

  const report = state.review?.report;
  const sending = state.phase === "sending";
  const needsConsent = report?.level === "high" && !report.blocked;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="break-all text-xs text-muted">{site ? `Asked by ${site}` : "Started by you"} on {network.name}</p>
        </div>
        {report && <RiskIndicator level={report.level} label={report.level === "low" ? "Looks normal" : undefined} />}
      </div>

      {state.phase === "checking" && (
        <p className="flex items-center gap-2 rounded-xl bg-surface p-4 text-sm text-muted" role="status">
          <Loader2 size={16} className="animate-spin text-accent" /> Trying it on the network first. Nothing is sent.
        </p>
      )}

      {state.phase === "offline" && (
        <div className="rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
          <p className="font-semibold">We could not check this</p>
          <p className="mt-1 text-xs text-muted">The network did not answer. Nothing was sent, and you cannot approve until the check works.</p>
        </div>
      )}

      {report && (
        <>
          <p className={cn("text-xl font-semibold leading-snug", report.level === "high" ? "text-danger" : report.level === "review" ? "text-warning" : "text-success")}>
            {report.headline}
          </p>

          <dl className="space-y-2 rounded-xl bg-surface p-3 text-sm">
            {report.changes.map((change) => (
              <div key={change.key} className="flex justify-between gap-4">
                <dt className="text-muted">{change.amount < 0n ? "You pay" : "You get"}</dt>
                <dd className={cn("break-all text-right font-mono", change.amount < 0n ? "text-danger" : "text-success")}>{change.text}</dd>
              </div>
            ))}
            {report.changes.length === 0 && !state.review.simulation.failed && <p className="text-muted">No tokens leave or enter your wallet.</p>}
            {report.deposit > 0n && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Storage deposit</dt>
                <dd className="font-mono">{fromUnits(report.deposit)} GNOT</dd>
              </div>
            )}
            {report.fee > 0n && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Network fee</dt>
                <dd className="font-mono">{fromUnits(report.fee)} GNOT</dd>
              </div>
            )}
          </dl>

          {report.findings.length > 0 && (
            <ul className="space-y-2">{report.findings.map((f, i) => <Finding key={`${f.title}-${i}`} finding={f} />)}</ul>
          )}
        </>
      )}

      <details className="rounded-xl bg-surface p-3 text-xs">
        <summary className="cursor-pointer font-medium">Exact steps ({messages.length})</summary>
        <ol className="mt-2 list-decimal space-y-2 pl-4 text-muted">
          {messages.map((message, i) => (
            <li key={i} className="break-words">
              {describeMessage(message)}
              {message.value.args?.length > 0 && <span className="block break-all font-mono">{message.value.args.join(", ")}</span>}
              {message.type === "/vm.m_run" && <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap">{message.value.package.files.map((f) => f.body).join("\n")}</pre>}
            </li>
          ))}
        </ol>
        {memo && <p className="mt-2 break-words text-muted">Memo: {memo}</p>}
      </details>

      {needsConsent && (
        <label className="flex items-start gap-2 text-xs">
          <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5" />
          I understand the risk and want to continue.
        </label>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant={report?.level === "high" ? "primary" : "secondary"} size="lg" onClick={onCancel} disabled={sending}>
          {site ? "Reject" : "Cancel"}
        </Button>
        {state.phase === "offline" || report?.blocked ? (
          <Button variant="secondary" size="lg" onClick={() => setAttempt((n) => n + 1)}>Check again</Button>
        ) : (
          <Button
            variant={report?.level === "high" ? "danger" : "primary"}
            size="lg"
            onClick={approve}
            disabled={!report || sending || (needsConsent && !accepted)}
          >
            {sending ? "Sending…" : "Approve"}
          </Button>
        )}
      </div>
      <p className="flex items-start gap-1.5 text-xs text-muted">
        <ShieldCheck size={12} className="mt-0.5 shrink-0" />
        Signed on your device. The check is a test run, and results can change before it is final.
      </p>
    </Card>
  );
}
