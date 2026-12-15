import { useState } from "react";
import { Link } from "react-router-dom";
import { TriangleAlert, ShieldCheck, Network } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RiskIndicator from "@/components/ui/RiskIndicator";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import NoWallet from "@/components/wallet/NoWallet";
import { useAlerts } from "@/hooks/useWalletData";
import { useApprovals } from "@/hooks/useApprovals";
import { useWallet } from "@/hooks/useWallet";
import { asArray } from "@/lib/arrays";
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
  const { network } = useWallet();
  const [dismissed, setDismissed] = useState([]);

  if (alerts.loading || approvals.loading) return <Card><RowSkeletons rows={3} /></Card>;
  if (alerts.noWallet) return <NoWallet message="Security checks run once you have a wallet." />;
  if (alerts.error) return <Card><ErrorNotice onRetry={alerts.reload} /></Card>;

  const realAlerts = asArray(alerts.data);
  const realApprovals = asArray(approvals.data);

  const alertList = realAlerts.filter((a) => !dismissed.includes(a.id));
  
  const active = alertList.filter((a) => a.level !== "low").length;
  const unlimited = realApprovals.filter((a) => a.unlimited).length;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Active alerts" value={active} note={active ? "Review recommended" : "Nothing needs review"} icon={TriangleAlert} tone={active ? "text-warning" : "text-success"} />
        <Stat label="Unlimited allowances" value={unlimited} note="Contracts that can spend all of a token" icon={ShieldCheck} tone={unlimited ? "text-danger" : "text-success"} />
        <Stat label="Network" value={network.isMainnet ? "Mainnet" : "Testnet"} note={network.name} icon={Network} />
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
    </div>
  );
}