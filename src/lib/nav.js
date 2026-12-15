import {
  LayoutDashboard, Coins, Sparkles, Send, Repeat, ArrowLeftRight,
  FileCheck2, ShieldCheck, BookOpen, Compass, Settings,
  Wallet, Activity, Bot, ShieldAlert,
} from "lucide-react";

export const dashboardNav = [
  { to: "/app", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/app/assets", label: "My Assets", icon: Coins },
  { to: "/app/assistant", label: "AI Assistant", icon: Sparkles },
  { to: "/app/send-receive", label: "Send / Receive", icon: Send },
  { to: "/app/swap", label: "Swap", icon: Repeat },
  { to: "/app/guard", label: "Guard", icon: ShieldAlert },
  { to: "/app/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/app/approvals", label: "Approvals", icon: FileCheck2 },
  { to: "/app/security", label: "Security Centre", icon: ShieldCheck },
  { to: "/app/learn", label: "DeFi Learning", icon: BookOpen },
  { to: "/app/gno", label: "Gno Explorer", icon: Compass },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export const popupNav = [
  { to: "/popup", label: "Wallet", icon: Wallet, end: true },
  { to: "/popup/activity", label: "Activity", icon: Activity },
  { to: "/popup/ai", label: "AI", icon: Bot },
  { to: "/popup/settings", label: "Settings", icon: Settings },
];