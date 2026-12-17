import { useState } from "react";
import { useLocation } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import NoWallet from "@/components/wallet/NoWallet";
import { useWallet } from "@/hooks/useWallet";
import { networkById } from "@/services/gno/networks";
import { parseLink } from "@/services/gno/links";
import AppMark from "./AppMark";
import AppView from "./AppView";
import BusyApps from "./BusyApps";

// Sites we connected to with this wallet before listing them.
const sites = [
  ["GnoSwap", "Swap and earn", "https://gnoswap.io"],
  ["gno.world", "Chat rooms and windows", "https://gno.world"],
];

export default function AppsPage() {
  const { state } = useLocation();
  const { address, network, setNetwork } = useWallet();
  const [text, setText] = useState(state?.link ?? "");
  const [link, setLink] = useState(() => parseLink(state?.link));
  const [problem, setProblem] = useState("");
  const other = link?.network && link.network !== network.id ? networkById(link.network) : null;

  if (!address) return <NoWallet message="Apps open here once you have a wallet." />;

  const open = (value) => {
    const next = parseLink(value);
    const usable = next && next.kind !== "address";
    setText(value);
    setLink(usable ? next : null);
    setProblem(usable ? "" : "Paste a Gno.land link or a path that starts with gno.land/r/");
  };
  const back = () => { setLink(null); setText(""); };

  return (
    <div className="mx-auto w-full max-w-xl space-y-4">
      <Card className="p-5">
        <h2 className="text-base font-semibold">Open any app, token or NFT</h2>
        <p className="mb-3 text-xs text-muted">Paste its Gno.land link. Every action is checked before you approve it.</p>
        <form onSubmit={(e) => { e.preventDefault(); open(text.trim()); }} className="flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Link or path" placeholder="gno.land/r/…" spellCheck={false} className="h-11 w-full min-w-0 rounded-xl border border-line bg-surface px-3 font-mono text-sm outline-none focus:border-accent" />
          <Button type="submit" className="h-11" disabled={!text.trim()}>Open</Button>
        </form>
        {problem && <p className="mt-2 text-xs text-danger" role="alert">{problem}</p>}
      </Card>

      {link && other && (
        <Card className="space-y-3 p-5">
          <p className="text-sm">This link is for {other.name}, and you are on {network.name}.{other.isMainnet && " Mainnet uses real money."}</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={back}>Cancel</Button>
            <Button onClick={() => setNetwork(other)}>Switch</Button>
          </div>
        </Card>
      )}
      {link && link.kind !== "address" && !other && <AppView key={`${network.id} ${JSON.stringify(link)}`} link={link} network={network} address={address} onBack={back} />}

      {!link && (
        <>
          <Card className="p-5">
            <h2 className="mb-2 text-base font-semibold">Sites that work with Zetora</h2>
            <ul className="divide-y divide-line">
              {sites.map(([name, about, url]) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer" className="flex min-h-14 items-center justify-between gap-3 hover:text-accent">
                    <AppMark name={name} />
                    <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{name}</span><span className="block text-xs text-muted">{about}</span></span>
                    <ExternalLink size={15} className="shrink-0 text-muted" />
                  </a>
                </li>
              ))}
            </ul>
          </Card>
          <BusyApps network={network} onOpen={open} />
        </>
      )}
    </div>
  );
}
