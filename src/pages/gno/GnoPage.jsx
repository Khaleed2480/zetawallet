import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Compass, FlaskConical, Sparkles, CircleCheck, CircleDashed } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RiskIndicator from "@/components/ui/RiskIndicator";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { getNetworkInfo, getRealms } from "@/services/gno/gnoClient";
import { sampleNetwork, sampleRealms, sampleGnoActivity } from "@/data/mock/sampleGno";
import { USE_MOCK } from "@/services/api/client";
import { asArray } from "@/lib/arrays";

const activities = [
  "Swap tokens through realms",
  "Stake and claim rewards",
  "Register names and profiles",
  "Join governance boards",
];

export default function GnoPage() {
  const navigate = useNavigate();
  const net = useAsync(() => getNetworkInfo(), [], true);
  const realms = useAsync(() => getRealms(), [], true);
  const [useSample, setUseSample] = useState(false);

  if (net.loading || realms.loading) return <Card><RowSkeletons rows={3} /></Card>;
  if (realms.error) return <Card><ErrorNotice onRetry={realms.reload} /></Card>;

  const realList = asArray(realms.data);
  const isSample = realList.length === 0 && useSample;
  const list = isSample ? sampleRealms : realList;
  const info = isSample ? sampleNetwork : net.data;
  const connected = info?.status === "connected";

  const ask = (prompt) => navigate("/app/assistant", { state: { prompt } });

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      {isSample && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-warning">
          <span>Sample data. These realms and numbers are illustrative, not live Gno.land data.</span>
          <button onClick={() => setUseSample(false)} className="font-semibold underline">Hide sample</button>
        </div>
      )}

      <Card className="p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Compass size={16} className="text-accent" /> Gno.land
            </p>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
              Gno.land runs smart contracts written in Gno, called realms. Zetora Wallet is built to show what a realm
              call does before you sign it.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-elevated px-3 py-1 text-xs">
            {connected ? <CircleCheck size={13} className="text-success" /> : <CircleDashed size={13} className="text-muted" />}
            {connected ? "Connected" : isSample ? "Sample" : "Not connected"}
          </span>
        </div>

        <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-4">
          {[
            ["Network", info?.name ?? "Unknown"],
            ["RPC", info?.rpc ?? "Unknown"],
            ["Chain ID", info?.chainId ?? "Unknown"],
            ["Latest block", info?.latestBlock ?? "Unknown"],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0 rounded-xl bg-surface p-3">
              <dt className="text-muted">{k}</dt>
              <dd className="mt-1 break-all font-mono">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-semibold">Supported on-chain activities</h2>
        <ul className="mt-3 grid gap-2 text-xs text-muted sm:grid-cols-2">
          {activities.map((a) => (
            <li key={a} className="rounded-xl bg-surface px-3 py-2">{a}</li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] text-muted">
          Swaps run on GnoSwap. Other apps can connect through the browser extension.
        </p>
      </Card>

      {list.length === 0 ? (
        <Card className="p-8 text-center">
          <h2 className="text-base font-semibold">No realm data yet</h2>
          <p className="mt-2 text-sm text-muted">
            {USE_MOCK ? "Realm information appears once the Gno.land connection is configured." : "No realms were returned."}
          </p>
          {USE_MOCK && (
            <Button onClick={() => setUseSample(true)} variant="secondary" className="mt-5 w-full sm:w-auto">
              <FlaskConical size={15} /> Preview with sample data
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((r) => (
            <Card key={r.path} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 break-all font-mono text-[11px] text-accent">{r.path}</p>
                <RiskIndicator level={r.verified ? "low" : "review"} label={r.verified ? "Verified source" : "Unverified source"} />
              </div>
              <h3 className="mt-2 text-sm font-semibold">{r.name}</h3>
              <p className="mt-1 text-xs text-muted">{r.description}</p>
              <p className="mt-3 break-words font-mono text-[11px] text-muted">
                Functions: {(r.functions ?? []).join(" · ")}
              </p>
              <div className="mt-4 flex flex-1 items-end justify-between gap-2">
                <span className="text-[11px] text-muted">
                  {r.calls24h == null ? "Calls unavailable" : `${r.calls24h} calls (24h)`}
                </span>
                <Button size="sm" variant="secondary" onClick={() => ask(`Explain what the Gno realm ${r.path} does and what to check before calling it`)}>
                  <Sparkles size={13} /> Ask AI
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {isSample && (
        <Card>
          <h2 className="p-4 text-sm font-semibold">Recent realm activity</h2>
          <div className="divide-y divide-line border-t border-line">
            {sampleGnoActivity.map((a) => (
              <div key={a.id} className="flex justify-between gap-4 px-4 py-3 text-xs">
                <span className="min-w-0 break-words">{a.text}</span>
                <span className="shrink-0 text-muted">{a.time}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}