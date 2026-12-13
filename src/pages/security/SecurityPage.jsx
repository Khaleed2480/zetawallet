import { useState } from "react";
import { Link } from "react-router-dom";
import { FlaskConical, TriangleAlert, ShieldCheck, Network } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RiskIndicator from "@/components/ui/RiskIndicator";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import { useAlerts } from "@/hooks/useWalletData";
import { useApprovals } from "@/hooks/useApprovals";
import { useAsync } from "@/hooks/useAsync";
import { getChainName } from "@/services/wallet/walletProvider";
import { sampleAlerts, sampleApprovals, sampleActivity } from "@/data/mock/sampleSecurity";
import { USE_MOCK } from "@/services/api/client";
import { cn } from "@/lib/cn";

function Stat({ label, value, note, icon: Icon, tone }) {
  return (
    <Card className="p-4">
      <p className="flex items-center gap-1.5 text-xs text-muted"><Icon size={13} /> {label}</p>
      <p className={cn("mt-2 text-2xl font-semibold", tone)}>{value}</p>
      <p className="mt-1 text-xs text-muted">{note}</p>
    </Card>
  );
}

export default function SecurityPage() {
  const alerts = useAlerts();
  const approvals = useApprovals();
  const chain = useAsync(() => getChainName(), [], true);
  const [useSample, setUseSample] = useState(false);
  const [dismissed, setDismissed] = useState([]);

  if (alerts.loading || approvals.loading) return <Card><RowSkeletons rows={3} /></Card>;
  if (alerts.error) return <Card><ErrorNotice onRetry={alerts.reload} /></Card>;

  const realAlerts = alerts.data ?? [];
  const realApprovals = approvals.data ?? [];
  const isSample = realAlerts.length === 0 && realApprovals.length === 0 && useSample;

  const alertList = (isSample ? sampleAlerts : realAlerts).filter((a) => !dismissed.includes(a.id));
  const approvalList = isSample ? sampleApprovals : realApprovals;

  const active = alertList.filter((a) => a.level !== "low").length;
  const unlimited = approvalList.filter((a) => a.unlimited).length;
  const unsupported = chain.data === "Unsupported network";

  if (!isSample && realAlerts.length === 0 && realApprovals.length === 0) {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <h2 className="text-lg font-semibold">No security data yet</h2>
        <p className="mt-2 text-sm text-muted">
          {USE_MOCK
            ? "Security observations appear once the backend is connected."
            : "No alerts or risky permissions were found for this wallet."}
        </p>
        {USE_MOCK && (
          <Button onClick={() => setUseSample(true)} variant="secondary" className="mt-5 w-full">
            <FlaskConical size={15} /> Preview with sample data
          </Button>
        )}
        {unsupported && (
          <p className="mt-4 rounded-lg bg-warning/10 p-3 text-xs text-warning">
            Your wallet is on a network Zetora Wallet does not support yet.
          </p>
        )}
      </Card>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4">
      {isSample && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-warning">
          <span>Sample data. These are not real alerts for your wallet.</span>
          <button onClick={() => { setUseSample(false); setDismissed([]); }} className="font-semibold underline">Hide sample</button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Active alerts" value={active} note={active ? "Review recommended" : "Nothing needs review"} icon={TriangleAlert} tone={active ? "text-warning" : "text-success"} />
        <Stat label="Unlimited allowances" value={unlimited} note="Contracts that can spend all of a token" icon={ShieldCheck} tone={unlimited ? "text-danger" : "text-success"} />
        <Stat label="Network" value={chain.data ?? "…"} note={unsupported ? "Unsupported network. Switch in your wallet." : "Detected from your wallet"} icon={Network} tone={unsupported ? "text-warning" : undefined} />
      </div>

      <Card>
        <div className="flex items-center justify-between p-4">
          <h2 className="text-sm font-semibold">Observations and recommendations</h2>
          <Link to="/app/approvals" className="text-xs text-accent hover:underline">Open Approvals</Link>
        </div>
        {alertList.length === 0 ? (
          <p className="border-t border-line p-6 text-center text-sm text-muted">No open observations.</p>
        ) : (
          <div className="divide-y divide-line border-t border-line">
            {alertList.map((a) => (
              <div key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <RiskIndicator level={a.level} />
                  <p className="mt-2 text-sm font-medium">{a.title}</p>
                  <p className="mt-1 text-xs text-muted">{a.detail}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {a.action && <Button as={Link} to={a.action.to} size="sm">{a.action.label}</Button>}
                  <Button variant="secondary" size="sm" onClick={() => setDismissed((d) => [...d, a.id])}>Dismiss</Button>
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="border-t border-line px-4 py-3 text-[11px] text-muted">
          These are observations, not guarantees. No result means a transaction or contract is guaranteed safe.
        </p>
      </Card>

      <Card>
        <h2 className="p-4 text-sm font-semibold">Recent security activity</h2>
        <div className="divide-y divide-line border-t border-line">
          {isSample ? (
            sampleActivity.map((a) => (
              <div key={a.id} className="flex justify-between gap-4 px-4 py-3 text-xs">
                <span className="min-w-0">{a.text}</span>
                <span className="shrink-0 text-muted">{a.time}</span>
              </div>
            ))
          ) : (
            <p className="p-6 text-center text-xs text-muted">Security activity appears once the backend is connected.</p>
          )}
        </div>
      </Card>
    </div>
  );
}