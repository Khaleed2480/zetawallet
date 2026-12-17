import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ExternalLink, Search } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ErrorNotice from "@/components/ui/ErrorNotice";
import RiskIndicator from "@/components/ui/RiskIndicator";
import { RowSkeletons } from "@/components/ui/Skeleton";
import NoWallet from "@/components/wallet/NoWallet";
import TransactionReview from "@/components/wallet/TransactionReview";
import PublishGuard from "./PublishGuard";
import { useAsync } from "@/hooks/useAsync";
import { useWallet } from "@/hooks/useWallet";
import { getRules, guardPathFor, noteMessage, rulesMessage } from "@/services/gno/guard";
import { getPackageMeta } from "@/services/gno/rpc";
import { describeLookup } from "@/services/ai/intents";
import { lookupTarget } from "@/services/safety/lookup";
import { fromUnits, toUnits } from "@/services/gno/units";
import { isValidAddress } from "@/lib/address";

const field = "h-11 w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent";
const isTarget = (text) => isValidAddress(text) || /^gno\.land\/r\/[a-z0-9_./-]+$/.test(text);

async function loadGuard(network, address) {
  const path = network.guard || guardPathFor(address);
  const meta = await getPackageMeta(network, path);
  const live = meta?.status === "live";
  return { path, live, waiting: !!meta && !live, rules: live ? await getRules(network, path, address) : null };
}

function Lookup({ network, guard, initial, onNote }) {
  const [text, setText] = useState(initial ?? "");
  const [reason, setReason] = useState("");
  const [result, setResult] = useState({ phase: "idle" });
  const target = text.trim();

  const look = async (event) => {
    event?.preventDefault();
    setResult({ phase: "loading" });
    try {
      setResult({ phase: "ready", info: await lookupTarget(network, guard, target) });
    } catch {
      setResult({ phase: "error" });
    }
  };

  useEffect(() => {
    if (initial && isTarget(initial)) look();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card className="space-y-4 p-5">
      <div>
        <h2 className="text-base font-semibold">Check an app or address</h2>
        <p className="text-xs text-muted">See who published it, how old it is and what people say.</p>
      </div>
      <form onSubmit={look} className="flex gap-2">
        <input value={text} onChange={(e) => { setText(e.target.value); setResult({ phase: "idle" }); }} aria-label="App path or address" placeholder="gno.land/r/… or g1…" spellCheck={false} className={`${field} font-mono`} />
        <Button type="submit" disabled={!isTarget(target) || result.phase === "loading"} className="h-11"><Search size={15} /> Check</Button>
      </form>
      {result.phase === "error" && <ErrorNotice message="The network did not answer." onRetry={look} />}
      {result.phase === "ready" && (
        <div className="space-y-3 rounded-xl bg-surface p-4">
          <RiskIndicator level={result.info.level} label={result.info.level === "low" ? "No warnings found" : undefined} />
          <p className="text-sm leading-relaxed">{describeLookup(result.info)}</p>
          {result.info.creator && <p className="break-all font-mono text-xs text-muted">Published by {result.info.creator}</p>}
          {guard && result.info.exists && (
            <div className="space-y-2 border-t border-line pt-3">
              <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={140} aria-label="Your reason" placeholder="What happened? This is public." className={field} />
              <div className="grid grid-cols-2 gap-2">
                <Button variant="danger" disabled={!reason.trim()} onClick={() => onNote("warn", target, reason.trim())}>Warn others</Button>
                <Button variant="secondary" disabled={!reason.trim()} onClick={() => onNote("vouch", target, reason.trim())}>Vouch for it</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function Rules({ rules, initial, onSave }) {
  const [limit, setLimit] = useState(initial ?? (rules?.maxSend ? fromUnits(rules.maxSend) : ""));
  const [block, setBlock] = useState(rules?.blockWarned ?? true);
  const units = limit.trim() === "" ? 0n : toUnits(limit);

  return (
    <Card className="space-y-4 p-5">
      <div>
        <h2 className="text-base font-semibold">My limits</h2>
        <p className="text-xs text-muted">Stored on chain. This wallet refuses to sign past them. Other wallets do not know about them.</p>
      </div>
      <label className="block text-xs text-muted">
        Most GNOT in one transaction
        <input value={limit} onChange={(e) => setLimit(e.target.value)} inputMode="decimal" placeholder="No limit" className={`${field} mt-1 font-mono`} />
        {units === null && <span className="mt-1 block text-danger">Enter a number, or leave it empty for no limit.</span>}
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={block} onChange={(e) => setBlock(e.target.checked)} className="mt-1" />
        Block apps that have more warnings than vouches
      </label>
      <Button disabled={units === null} onClick={() => onSave(units, block)}>{rules ? "Update my limits" : "Save my limits"}</Button>
    </Card>
  );
}

export default function GuardPage() {
  const { state } = useLocation();
  const { address, network } = useWallet();
  const guard = useAsync(() => loadGuard(network, address), [network, address], !!address);
  const [pending, setPending] = useState(null);

  if (!address) return <NoWallet message="Guard reads your limits once you have a wallet." />;
  if (guard.loading) return <Card><RowSkeletons rows={3} /></Card>;
  if (guard.error) return <Card><ErrorNotice message="The network did not answer." onRetry={guard.reload} /></Card>;

  const { path, live, waiting, rules } = guard.data;
  const owner = path === guardPathFor(address); // only this account can publish it
  const done = () => { setPending(null); guard.reload(); };

  if (pending) {
    return <div className="mx-auto max-w-xl"><TransactionReview title={pending.title} messages={pending.messages} onCancel={() => setPending(null)} onDone={done} /></div>;
  }

  return (
    <div className="mx-auto w-full max-w-xl space-y-4">
      <Lookup
        key={state?.target}
        network={network}
        guard={live ? path : null}
        initial={state?.target}
        onNote={(kind, target, reason) => setPending({ title: kind === "warn" ? "Publish your warning" : "Publish your vouch", messages: [noteMessage(address, path, kind, target, reason)] })}
      />
      {!live && !owner && <p className="text-center text-xs text-muted">Community ratings are not live on {network.name} yet. Zetora still checks who published an app, its age, and every transaction.</p>}
      {!live && owner && <PublishGuard address={address} network={network} waiting={waiting} onDone={guard.reload} />}
      {live && (
        <>
          <Rules key={state?.limit} rules={rules} initial={state?.limit} onSave={(limit, block) => setPending({ title: "Save my limits", messages: [rulesMessage(address, path, limit, block)] })} />
          <a href={`${network.gnoweb}${path.slice("gno.land".length)}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-xs text-muted hover:text-accent">
            <ExternalLink size={13} /> See Guard on Gno.land
          </a>
        </>
      )}
    </div>
  );
}
