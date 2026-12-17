import { useState } from "react";
import { Link } from "react-router-dom";
import { CircleX } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import TxLink from "@/components/ui/TxLink";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import { useNotifications } from "@/hooks/useNotifications";
import { cn } from "@/lib/cn";

const filters = [["all", "All"], ["unread", "Unread"]];

export default function NotificationsPage() {
  const notes = useNotifications();
  const [filter, setFilter] = useState("all");
  const [readIds, setReadIds] = useState([]);

  const real = notes.data ?? [];
  const all = real.map((n) => ({ ...n, read: n.read || readIds.includes(n.id) }));
  const list = all.filter((n) => filter === "all" || !n.read);
  const unread = all.filter((n) => !n.read).length;

  if (notes.loading) return <Card><RowSkeletons rows={4} /></Card>;
  if (notes.error) return <Card><ErrorNotice onRetry={notes.reload} /></Card>;

  if (all.length === 0) {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <h2 className="text-lg font-semibold">No notifications</h2>
        <p className="mt-2 text-sm text-muted">
          You're all caught up.
        </p>
      </Card>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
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
              return (
                <div key={n.id} className={cn("flex gap-3 p-4", !n.read && "bg-elevated/40")}>
                  <CircleX size={18} className="mt-0.5 shrink-0 text-danger" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-medium">
                        {n.title}
                        {!n.read && <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" aria-label="Unread" />}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-muted">{n.detail}</p>
                    <div className="mt-2 flex gap-3 text-xs">
                      {n.link && <Link to={n.link} onClick={() => setReadIds((r) => [...r, n.id])} className="text-accent hover:underline">View</Link>}
                      <TxLink hash={n.hash} chainId={n.chainId} />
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
