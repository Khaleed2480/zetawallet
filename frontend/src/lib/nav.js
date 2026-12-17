import {
  LayoutDashboard, LayoutGrid, Coins, Sparkles, ArrowUpRight, ArrowDownLeft, Repeat, ArrowLeftRight,
  ShieldCheck, BookOpen, Settings, Bot,
} from "lucide-react";

// Pages that share the Safety menu item.
export const safetyTabs = [
  { to: "/app/security", label: "Overview" },
  { to: "/app/guard", label: "Check an app" },
  { to: "/app/approvals", label: "Permissions" },
];

export const dashboardNav = [
  { to: "/app", label: "Overview", icon: LayoutDashboard },
  { to: "/app/assets", label: "Assets", icon: Coins },
  { to: "/app/assistant", label: "AI Assistant", icon: Sparkles },
  { to: "/app/send", label: "Send", icon: ArrowUpRight },
  { to: "/app/receive", label: "Receive", icon: ArrowDownLeft },
  { to: "/app/swap", label: "Swap", icon: Repeat },
  { to: "/app/transactions", label: "Activity", icon: ArrowLeftRight },
  { to: "/app/apps", label: "Apps", icon: LayoutGrid },
  { to: "/app/security", label: "Safety", icon: ShieldCheck, also: safetyTabs.map((t) => t.to) },
  { to: "/app/ai-spending", label: "AI Spending", icon: Bot },
  { to: "/app/learn", label: "Learn", icon: BookOpen },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export const isActive = (item, pathname) => item.to === pathname || !!item.also?.includes(pathname);

export const titleFor = (pathname) =>
  pathname === "/app/notifications" ? "Notifications" : dashboardNav.find((n) => isActive(n, pathname))?.label ?? "Overview";

// Short pages sit in the middle of the screen. Lists start at the top, so they do not move while filtering.
export const isCentered = (pathname) => ["/app/send", "/app/receive", "/app/swap", "/app/ai-spending", "/app/notifications"].includes(pathname);
