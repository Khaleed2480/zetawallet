import { useState } from "react";
import { ExternalLink } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ErrorNotice from "@/components/ui/ErrorNotice";
import RiskIndicator from "@/components/ui/RiskIndicator";
import { RowSkeletons } from "@/components/ui/Skeleton";
import TransactionReview from "@/components/wallet/TransactionReview";
import { useAsync } from "@/hooks/useAsync";
import { describeLookup } from "@/services/ai/intents";
import { appCall, readApp } from "@/services/gno/apps";
import { findGuard } from "@/services/gno/guard";
import { findTokens, readToken } from "@/services/gno/tokenInfo";
import { fromUnits, ugnotIn } from "@/services/gno/units";
import { lookupTarget } from "@/services/safety/lookup";
import AppActions from "./AppActions";
import NftCard from "./NftCard";
import TokenCard from "./TokenCard";

async function load(network, address, link) {
  const guard = await findGuard(network, address).catch(() => null);
  const info = await lookupTarget(network, guard, link.path);
  if (!info.exists || !info.live) return { info, app: null, tokens: [] };
  const [app, found] = await Promise.all([readApp(network, link.path), findTokens(network, link).catch(() => [])]);
  const tokens = await Promise.all(found.slice(0, 3).map((t) => readToken(network, t)));
  return { info, app, tokens };
}

// Shows what any app is, what people say about it, and every button it offers.
export default function AppView({ link, network, address, onBack }) {
  const view = useAsync(() => load(network, address, link), [network, address, link]);
  const [pending, setPending] = useState(null);
  const [nftId, setNftId] = useState(link.id ?? "");

  if (view.loading) return <Card><RowSkeletons rows={4} /></Card>;
  if (view.error) return <Card><ErrorNotice message="The network did not answer." onRetry={view.reload} /></Card>;

  const { info, app, tokens } = view.data;
  if (!app) {
    return (
      <Card className="space-y-3 p-5">
        <p className="text-sm">{info.exists ? "This app is waiting for approval by Gno.land, so it does not work yet." : `Nothing is published at this path on ${network.name}. It may be on the other network.`}</p>
        <Button variant="secondary" onClick={onBack}>Back</Button>
      </Card>
    );
  }
  if (pending) {
    return <TransactionReview title={pending.title} messages={pending.messages} onCancel={() => setPending(null)} onDone={() => { setPending(null); view.reload(); }} />;
  }

  const buy = app.actions.find((a) => /^buy/i.test(a.name));
  const idInput = buy?.inputs.find((p) => /^(tid|id|tokenid)$/i.test(p.name));
  const fromLink = link.call && { func: link.call.func, args: link.call.args, gnot: link.call.send ? fromUnits(ugnotIn(link.call.send)) : "" };
  const initial = fromLink ?? (app.kind === "nft" && buy && idInput && nftId ? { func: buy.name, args: { [idInput.name]: nftId }, gnot: "" } : null);
  const missing = fromLink && !app.actions.some((a) => a.name === fromLink.func);

  const review = (action, values, gnot) => {
    const message = appCall(address, link.path, action, values, gnot);
    if (message) setPending({ title: `${action.name} on ${link.path.split("/").at(-1)}`, messages: [message] });
  };

  return (
    <div className="space-y-4">
      {tokens.map((t) => <TokenCard key={t.key} token={t} />)}
      {app.kind === "nft" && <NftCard network={network} path={link.path} initialId={link.id} address={address} canBuy={!!buy} onId={setNftId} />}
      <Card className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-semibold">{link.path.split("/").filter((p) => !/^v\d+$/.test(p)).at(-1)}</h2>
            <p className="break-all font-mono text-xs text-muted">{link.path}</p>
          </div>
          <RiskIndicator level={info.level} label={info.level === "low" ? "No warnings found" : undefined} />
        </div>
        <p className="text-sm leading-relaxed text-muted">{describeLookup(info)}</p>
        {missing && <p className="rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs">The link asks for {fromLink.func}, but this app has no such button that Zetora can use.</p>}
        {app.actions.length > 0 ? <AppActions key={`${initial?.func} ${nftId}`} isToken={tokens.length > 0} actions={app.actions} initial={initial} onReview={review} /> : <p className="text-sm">This app has no buttons Zetora can use.</p>}
        {app.hidden > 0 && <p className="text-xs text-muted">{app.hidden} more {app.hidden === 1 ? "action needs" : "actions need"} a developer tool.</p>}
        <div className="flex flex-wrap justify-between gap-3 text-xs">
          <button onClick={onBack} className="min-h-11 text-muted hover:text-ink">Back to apps</button>
          <a href={`${network.gnoweb}${link.path.slice("gno.land".length)}`} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-1.5 text-muted hover:text-accent"><ExternalLink size={13} /> See it on Gno.land</a>
        </div>
      </Card>
    </div>
  );
}
