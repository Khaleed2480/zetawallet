import { NavLink, Outlet } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import Logo from "@/components/ui/Logo";
import ConnectGate from "@/components/wallet/ConnectGate";
import { useWallet } from "@/hooks/useWallet";
import { popupNav } from "@/lib/nav";
import { cn } from "@/lib/cn";

export default function PopupLayout() {
  const { status } = useWallet();

  return (
    <div className="grid min-h-dvh place-items-center bg-surface p-4 max-[430px]:p-0">
      <div
        className={cn(
          "flex h-[min(600px,calc(100dvh-2rem))] w-[375px] max-w-full flex-col overflow-hidden rounded-2xl border border-line bg-bg shadow-2xl",
          "max-[430px]:h-dvh max-[430px]:w-full max-[430px]:rounded-none max-[430px]:border-0 max-[430px]:shadow-none"
        )}
      >
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
          <Logo size={24} />
          <span
            className={cn(
              "flex items-center gap-1 text-[11px]",
              status === "connected" ? "text-success" : "text-muted"
            )}
          >
            <ShieldCheck size={13} />
            {status === "connected" ? "Connected" : "Not connected"}
          </span>
        </header>

        <main className="relative min-h-0 flex-1 overflow-y-auto p-4">
          {status === "connected" ? <Outlet /> : <ConnectGate />}
        </main>

        <nav className="grid shrink-0 grid-cols-4 border-t border-line bg-surface">
          {popupNav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn("flex flex-col items-center gap-1 py-2.5 text-[11px]", isActive ? "text-accent" : "text-muted hover:text-ink")
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}