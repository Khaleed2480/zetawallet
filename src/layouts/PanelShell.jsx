import { useState } from "react";
import { NavLink, Link, Outlet, useLocation } from "react-router-dom";
import { Wallet, Coins, Sparkles, ArrowLeftRight, Menu, Copy, Check, Bell, Maximize2, ChevronDown, X } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { dashboardNav } from "@/lib/nav";
import { openDashboard } from "@/lib/extension";
import { useWallet } from "@/hooks/useWallet";
import { shortAddress } from "@/lib/format";
import { cn } from "@/lib/cn";

const main = [
  { to: "/app", label: "Home", icon: Wallet, end: true },
  { to: "/app/assets", label: "Assets", icon: Coins },
  { to: "/app/assistant", label: "AI", icon: Sparkles },
  { to: "/app/transactions", label: "Activity", icon: ArrowLeftRight },
];

export default function PanelShell() {
  const { pathname } = useLocation();
  const { account, network } = useWallet();
  const [copied, setCopied] = useState(false);
  const [more, setMore] = useState(false);
  const address = account?.address ?? "";

  const rest = dashboardNav.filter((n) => n.to !== "/app" && !main.some((m) => m.to === n.to));
  const moreActive = rest.some((n) => pathname.startsWith(n.to));

  const copy = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-bg">
      <header className="flex shrink-0 items-start justify-between gap-2 px-4 pb-2 pt-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-base font-semibold">
            {account?.name ?? "Zetora Wallet"} <ChevronDown size={14} className="text-muted" />
          </p>
          <button
            onClick={copy}
            className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-elevated px-2.5 py-1 font-mono text-[11px] text-muted hover:text-ink"
          >
            {address ? shortAddress(address) : "No wallet"}
            {address && (copied ? <Check size={11} className="text-success" /> : <Copy size={11} />)}
          </button>
          <p className="mt-1 text-[11px] text-muted">{network?.name ?? ""}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <ThemeToggle />
          <button
            onClick={() => openDashboard("/app")}
            aria-label="Open in full screen"
            title="Open in full screen"
            className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-card text-muted hover:text-ink"
          >
            <Maximize2 size={16} />
          </button>
          <Link
            to="/app/notifications"
            aria-label="Notifications"
            className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-card text-muted hover:text-ink"
          >
            <Bell size={16} />
          </Link>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 pb-4">
        <Outlet />
      </main>

      <nav className="grid shrink-0 grid-cols-5 border-t border-line bg-surface">
        {main.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn("flex flex-col items-center gap-1 py-2.5 text-[11px]", isActive ? "text-accent" : "text-muted hover:text-ink")
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
        <button
          onClick={() => setMore(true)}
          className={cn("flex flex-col items-center gap-1 py-2.5 text-[11px]", moreActive ? "text-accent" : "text-muted hover:text-ink")}
        >
          <Menu size={20} />
          More
        </button>
      </nav>

      {more && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setMore(false)} />
          <div className="fixed inset-x-0 bottom-0 z-50 max-h-[75dvh] overflow-y-auto rounded-t-2xl border-t border-line bg-card p-3">
            <div className="mb-1 flex items-center justify-between px-2">
              <p className="text-sm font-semibold">More</p>
              <button onClick={() => setMore(false)} aria-label="Close" className="text-muted hover:text-ink">
                <X size={18} />
              </button>
            </div>
            {rest.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMore(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-3 text-sm",
                  pathname.startsWith(to) ? "bg-accent/10 text-accent" : "hover:bg-elevated"
                )}
              >
                <Icon size={18} />
                {label}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}