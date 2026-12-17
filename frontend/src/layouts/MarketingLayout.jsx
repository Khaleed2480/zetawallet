import { Link, Outlet } from "react-router-dom";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function MarketingLayout() {
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-20 bg-bg/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/"><Logo /></Link>
          <nav className="hidden gap-7 text-sm text-muted md:flex">
            <a href="#features" className="transition-colors hover:text-ink">Features</a>
            <a href="#how" className="transition-colors hover:text-ink">How it works</a>
            <a href="#extension" className="transition-colors hover:text-ink">Extension</a>
            <a href="#faq" className="transition-colors hover:text-ink">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              to="/app"
              className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-semibold text-bg transition-opacity hover:opacity-85"
            >
              <span className="hidden sm:inline">Open&nbsp;</span>Dashboard
            </Link>
          </div>
        </div>
      </header>
      <Outlet />
      <footer className="border-t border-line py-8 text-center text-xs text-muted">
        <p>Zetora Wallet. Your wallet, your AI, your control.</p>
        <p className="mt-3 flex justify-center gap-5">
          <a href="https://github.com/Khaleed2480/zetawallet" target="_blank" rel="noreferrer" className="py-2 hover:text-ink">Code on GitHub</a>
          <a href="https://onyx.testnets.gno.land/r/g17ua6tue6kglxxj95f3asrpm4e2ytwgq4f977xq/zetora/guard" target="_blank" rel="noreferrer" className="py-2 hover:text-ink">Guard on testnet</a>
        </p>
      </footer>
    </div>
  );
}