import { cn } from "@/lib/cn";

// Real money and test money must never look alike.
export default function NetworkBadge({ network, short = false, className }) {
  if (!network) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium",
        network.isMainnet ? "bg-ink text-bg" : "border border-dashed border-warning text-warning",
        className
      )}
    >
      {network.isMainnet ? "Mainnet" : "Testnet"}
      {!short && <span className="opacity-80">{network.isMainnet ? "real money" : "test coins"}</span>}
    </span>
  );
}
