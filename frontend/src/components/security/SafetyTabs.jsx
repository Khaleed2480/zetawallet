import { NavLink } from "react-router-dom";
import { safetyTabs } from "@/lib/nav";
import { cn } from "@/lib/cn";

export default function SafetyTabs() {
  return (
    <nav aria-label="Safety" className="mx-auto mb-4 flex w-full max-w-xl rounded-xl border border-line bg-surface p-1">
      {safetyTabs.map(({ to, label }) => (
        <NavLink key={to} to={to} className={({ isActive }) => cn("flex min-h-10 flex-1 items-center justify-center rounded-lg px-2 text-center text-xs font-medium", isActive ? "bg-accent text-black" : "text-muted hover:text-ink")}>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
