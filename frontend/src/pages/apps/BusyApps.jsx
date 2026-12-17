import Card from "@/components/ui/Card";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import AppMark from "./AppMark";
import { getBusyApps } from "@/services/gno/indexer";

export default function BusyApps({ network, onOpen }) {
  const apps = useAsync(() => getBusyApps(network), [network]);
  return (
    <Card className="p-5">
      <h2 className="text-base font-semibold">Busy right now</h2>
      <p className="mb-3 text-xs text-muted">Live from {network.name}. We have not checked these apps.</p>
      {apps.loading && <RowSkeletons rows={4} />}
      {apps.error && <ErrorNotice message="The list did not load." onRetry={apps.reload} />}
      {apps.data?.length === 0 && <p className="text-sm text-muted">Nothing was used in the last hours.</p>}
      <ul className="divide-y divide-line">
        {apps.data?.map((app) => (
          <li key={app.path}>
            <button onClick={() => onOpen(app.path)} className="flex min-h-14 w-full items-center justify-between gap-3 text-left hover:text-accent">
              <AppMark name={app.name} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{app.name}</span>
                <span className="block truncate font-mono text-xs text-muted">{app.path}</span>
              </span>
              <span className="shrink-0 font-mono text-xs text-muted">{app.users} {app.users === 1 ? "user" : "users"}</span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
