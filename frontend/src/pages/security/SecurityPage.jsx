import { useState } from "react";
import { Link } from "react-router-dom";
import { TriangleAlert, ShieldCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RiskIndicator from "@/components/ui/RiskIndicator";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import NoWallet from "@/components/wallet/NoWallet";
import { useAlerts } from "@/hooks/useWalletData";
import { useApprovals } from "@/hooks/useApprovals";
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
  const [dismissed, setDismissed] = useState([]);

  if (alerts.loading) return <Card><RowSkeletons rows={3} /></Card>;
  if (alerts.noWallet) return <NoWallet message="Security checks run once you have a wallet." />;
  if (alerts.error) return <Card><ErrorNotice onRetry={alerts.reload} /></Card>;

  const realAlerts = alerts.data ?? [];
  const realApprovals = approvals.data ?? [];

  const alertList = realAlerts.filter((a) => !dismissed.includes(a.id));
  
  const active = alertList.filter((a) => a.level !== "low").length;
  const unlimited = realApprovals.filter((a) => a.unlimited).length;

  return (
    <div className="mx-auto w-full max-w-xl space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Active alerts" value={active} note={active ? "Review recommended" : "Nothing needs review"} icon={TriangleAlert} tone={active ? "text-warning" : "text-success"} />
        <Stat label="Unlimited access" value={approvals.checking && !unlimited ? "…" : approvals.error ? "?" : unlimited} note={approvals.checking ? "Still checking older activity" : approvals.error ? "Could not finish checking" : "Apps that can take all of a token"} icon={ShieldCheck} tone={unlimited ? "text-danger" : approvals.checking || approvals.error ? "text-muted" : "text-success"} />
      </div>

      <Card>
        <div className="flex items-center justify-between p-4">
          <h2 className="text-sm font-semibold">What we found</h2>
          <Link to="/app/approvals" className="text-xs text-accent hover:underline">See permissions</Link>
        </div>
        {alertList.length === 0 ? (
          <p className="border-t border-line p-6 text-center text-sm text-muted">Nothing needs your attention.</p>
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
        <p className="border-t border-line px-4 py-3 text-xs text-muted">
          A clean result is not a promise that an app is safe.
        </p>
      </Card>
    </div>
  );
}
