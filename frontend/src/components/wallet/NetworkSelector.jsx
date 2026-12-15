import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { useWallet } from "@/hooks/useWallet";

export default function NetworkSelector() {
  const [open, setOpen] = useState(false);
  const { networks, network, setNetwork } = useWallet();

  if (!network) return <div className="h-9 w-28 animate-pulse rounded-xl bg-elevated" />;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 items-center gap-2 rounded-xl border border-line bg-card px-3 text-xs hover:bg-elevated"
      >
        <span className="font-mono text-[10px] text-accent">{network.tag}</span>
        <span className="hidden sm:inline">{network.name}</span>
        <ChevronDown size={14} className="text-muted" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <ul className="absolute right-0 z-40 mt-2 w-56 rounded-xl border border-line bg-elevated p-1 shadow-xl">
            {networks.map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => { setNetwork(n); setOpen(false); }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-card"
                >
                  <span>
                    <span className="mr-2 font-mono text-[10px] text-accent">{n.tag}</span>
                    {n.name}
                  </span>
                  {network.id === n.id && <Check size={14} className="text-accent" />}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}