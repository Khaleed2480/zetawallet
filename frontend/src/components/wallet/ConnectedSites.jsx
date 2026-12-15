import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import { isExtension } from "@/lib/extension";
import { disconnectSite, getSites } from "@/services/wallet/siteBridge";

export default function ConnectedSites() {
  const [sites, setSites] = useState([]);
  const refresh = () => getSites().then(setSites);

  useEffect(() => {
    refresh();
  }, []);

  if (!isExtension) return <p className="py-1 text-xs text-muted">Websites connect through the browser extension. Open settings there to manage them.</p>;
  if (sites.length === 0) return <p className="py-1 text-xs text-muted">No sites are connected.</p>;
  return sites.map(({ origin }) => (
    <div key={origin} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <span className="min-w-0 break-all font-mono text-xs">{origin}</span>
      <Button size="sm" variant="secondary" onClick={() => disconnectSite(origin).then(refresh)}>Disconnect</Button>
    </div>
  ));
}
