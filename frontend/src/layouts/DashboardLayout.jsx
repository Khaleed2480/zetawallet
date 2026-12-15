import { useState } from "react";
import { NavLink, Link, Outlet, useLocation } from "react-router-dom";
import { Menu, PanelLeftClose, PanelLeftOpen, Bell, Copy, Check, AppWindow, Sparkles, Maximize2 } from "lucide-react";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import NetworkSelector from "@/components/wallet/NetworkSelector";
import ConnectGate from "@/components/wallet/ConnectGate";
import PanelShell from "@/layouts/PanelShell";
import { dashboardNav } from "@/lib/nav";
import { isExtension, openDashboard } from "@/lib/extension";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useWallet } from "@/hooks/useWallet";
import { shortAddress } from "@/lib/format";
import { cn } from "@/lib/cn";

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { pathname } = useLocation();
  const { account, status } = useWallet();
  const narrow = useMediaQuery("(max-width: 767px)");
  const address = account?.address ?? "";

  // Extension, no unlocked wallet: full-height Create / Import / Unlock screen.
  if (isExtension && status !== "connected") return <ConnectGate fullScreen />;
  // Extension side panel (narrow): the compact MetaMask-style layout.
  if (isExtension && narrow) return <PanelShell />;

  const title = dashboardNav.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)))?.label ?? "Overview";

  const copyAddress = async () => {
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
    <div className="fixed inset-0 flex overflow-hidden">
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/60 md:hidden" onClick={() => setMobileOpen(false)} />}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-surface transition-all duration-200",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "md:static md:translate-x-0",
          collapsed ? "md:w-[72px]" : "md:w-64"
        )}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <Link to="/"><Logo showText={!collapsed} /></Link>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-lg p-1.5 text-muted hover:bg-elevated hover:text-ink md:block"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        <div className={cn("mx-3 mb-3 rounded-xl border border-line bg-card p-3", collapsed && "md:hidden")}>
          <p className="text-sm font-medium">{account?.name ?? "No wallet"}</p>
          <button
            onClick={copyAddress}
            disabled={!address}
            className="mt-1 flex items-center gap-1.5 font-mono text-xs text-muted hover:text-ink"
          >
            {address ? shortAddress(address) : "Not connected"}
            {address && (copied ? <Check size={12} className="text-success" /> : <Copy size={12} />)}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {dashboardNav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                  isActive ? "bg-accent/10 text-accent" : "text-muted hover:bg-elevated hover:text-ink",
                  collapsed && "md:justify-center"
                )
              }
            >
              <Icon size={18} className="shrink-0" />
              <span className={cn(collapsed && "md:hidden")}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className={cn("border-t border-line p-3", isExtension && "hidden")}>
          <Link
            to="/popup"
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-elevated hover:text-ink",
              collapsed && "md:justify-center"
            )}
          >
            <AppWindow size={18} className="shrink-0" />
            <span className={cn(collapsed && "md:hidden")}>View popup mode</span>
          </Link>
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-line px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="rounded-lg p-1.5 text-muted hover:bg-elevated md:hidden" aria-label="Open menu">
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <p className="truncate text-[11px] text-muted">Zetora Wallet / {title}</p>
              <h1 className="truncate text-lg font-semibold leading-tight">{title}</h1>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <NetworkSelector />
            {isExtension && (
              <button
                onClick={() => openDashboard("/app")}
                aria-label="Open in full screen"
                title="Open in full screen"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-card text-muted hover:text-ink lg:hidden"
              >
                <Maximize2 size={16} />
              </button>
            )}
            <ThemeToggle />
            <Link to="/app/notifications" className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-card text-muted hover:text-ink" aria-label="Notifications">
              <Bell size={16} />
            </Link>
            <Link to="/app/assistant" className="flex h-9 items-center gap-2 rounded-xl bg-accent px-3 text-xs font-semibold text-black hover:bg-accent-2">
              <Sparkles size={14} />
              <span className="hidden sm:inline">Ask AI</span>
            </Link>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6">
          {(status === "none" || status === "locked") && (
            <div className="mx-auto mb-4 flex max-w-6xl flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-warning">
              <span>
                {status === "locked"
                  ? "Your wallet is locked. Unlock it to see your data."
                  : "You're viewing Zetora Wallet without a wallet. Pages stay empty until you add one."}
              </span>
              <Link to="/onboarding" className="font-semibold underline">
                {status === "locked" ? "Unlock" : "Create a wallet"}
              </Link>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
