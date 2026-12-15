import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RiskIndicator from "@/components/ui/RiskIndicator";
import { Skeleton } from "@/components/ui/Skeleton";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { useAlerts } from "@/hooks/useWalletData";

export default function AIInsightsCard() {
  const { data: alerts, loading, error, noWallet, reload } = useAlerts();

  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles size={15} className="text-accent" /> What needs attention
        </h2>
        <Link to="/app/security" className="text-xs text-accent hover:underline">Security Centre</Link>
      </div>

      <div className="mt-4 flex-1 divide-y divide-line">
        {loading && (
          <div className="space-y-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}
        {noWallet && <p className="text-sm text-muted">Insights appear once you have a wallet.</p>}
        {error && <ErrorNotice onRetry={reload} />}
        {alerts?.length === 0 && <p className="text-sm text-muted">Nothing needs your attention. Every transaction is checked before you approve it.</p>}
        {alerts?.slice(0, 2).map((a) => (
          <div key={a.id} className="py-3 first:pt-0">
            <RiskIndicator level={a.level} />
            <p className="mt-2 text-sm font-medium">{a.title}</p>
            <p className="mt-1 text-xs text-muted">{a.detail}</p>
            <Link to={a.action.to} className="mt-2 inline-block text-xs text-accent hover:underline">
              {a.action.label} →
            </Link>
          </div>
        ))}
      </div>

      <Button as={Link} to="/app/assistant" variant="secondary" className="mt-4 w-full">
        Open AI Assistant
      </Button>
    </Card>
  );
}