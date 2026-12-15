import { useState } from "react";
import { Link } from "react-router-dom";
import { FlaskConical, CircleCheck, Clock, CircleX, TriangleAlert, Sparkles, Network } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import { useNotifications } from "@/hooks/useNotifications";
import { sampleNotifications } from "@/data/mock/sampleNotifications";
import { USE_MOCK } from "@/services/api/client";
import { asArray } from "@/lib/arrays";
import { cn } from "@/lib/cn";

const kinds = {
  success: { icon: CircleCheck, cls: "text-success", label: "Success" },
  pending: { icon: Clock, cls: "text-warning", label: "Pending" },
  failed: { icon: CircleX, cls: "text-danger", label: "Failed" },
  alert: { icon: TriangleAlert, cls: "text-warning", label: "Alert" },
  ai: { icon: Sparkles, cls: "text-accent", label: "AI" },
  network: { icon: Network, cls: "text-muted", label: "Network" },
};

const filters = [["all", "All"], ["unread", "Unread"], ["alert", "Alerts"], ["ai", "AI"]];

export default function NotificationsPage() {
  const notes = useNotifications();
  const [useSample, setUseSample] = useState(false);
  const [filter, setFilter] = useState("all");
  const [readIds, setReadIds] = useState([]);

  const real = asArray(notes.data);
  const isSample = real.length === 0 && useSample;
  const all = (isSample ? sampleNotifications : real).map((n) => ({ ...n, read: n.read || readIds.includes(n.id) }));
  const list = all.filter((n) => filter === "all" || (filter === "unread" ? !n.read : n.kind === filter));
  const unread = all.filter((n) => !n.read).length;

  if (notes.loading) return <Card><RowSkeletons rows={4} /></Card>;
  if (notes.error) return <Card><ErrorNotice onRetry={notes.reload} /></Card>;

  if (all.length === 0) {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <h2 className="text-lg font-semibold">No notifications</h2>
        <p className="mt-2 text-sm text-muted">
          {USE_MOCK ? "Wallet notifications appear once the backend is connected." : "You're all caught up."}
        </p>
        {USE_MOCK && (
          <Button onClick={() => setUseSample(true)} variant="secondary" className="mt-5 w-full">
            <FlaskConical size={15} /> Preview with sample data
          </Button>
        )}
      </Card>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      {isSample && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-warning">
          <span>Sample data. These are not real notifications.</span>
          <button onClick={() => { setUseSample(false); setReadIds([]); }} className="font-semibold underline">Hide sample</button>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1 text-xs">
          {filters.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={cn("h-8 shrink-0 rounded-lg px-3 font-medium", filter === id ? "bg-accent text-black" : "text-muted hover:text-ink")}
            >
              {label}
            </button>
          ))}
        </div>
        <Button variant="secondary" size="sm" disabled={unread === 0} onClick={() => setReadIds(all.map((n) => n.id))}>
          Mark all read ({unread})
        </Button>
      </div>

      <Card>
        {list.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Nothing here.</p>
        ) : (
          <div className="divide-y divide-line">
            {list.map((n) => {
              const k = kinds[n.kind] ?? kinds.network;
              const Icon = k.icon;
              return (
                <div key={n.id} className={cn("flex gap-3 p-4", !n.read && "bg-elevated/40")}>
                  <Icon size={18} className={cn("mt-0.5 shrink-0", k.cls)} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium">
                        {n.title}
                        {!n.read && <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" aria-label="Unread" />}
                      </p>
                      <span className="shrink-0 text-[11px] text-muted">{n.time}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted">{n.detail}</p>
                    <div className="mt-2 flex gap-3 text-xs">
                      {n.link && <Link to={n.link} onClick={() => setReadIds((r) => [...r, n.id])} className="text-accent hover:underline">View</Link>}
                      {!n.read && <button onClick={() => setReadIds((r) => [...r, n.id])} className="text-muted hover:text-ink">Mark read</button>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}