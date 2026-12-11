import { Link, Outlet } from "react-router-dom";
import Logo from "@/components/ui/Logo";
import Button from "@/components/ui/Button";

export default function MarketingLayout() {
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/"><Logo /></Link>
          <nav className="hidden gap-6 text-sm text-muted md:flex">
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#faq" className="hover:text-ink">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button as={Link} to="/login" variant="ghost" size="sm">Log in</Button>
            <Button as={Link} to="/signup" size="sm">Install Extension</Button>
          </div>
        </div>
      </header>
      <Outlet />
      <footer className="border-t border-line py-8 text-center text-xs text-muted">
        ZetaWallet · Your Wallet. Your AI. Your Control.
      </footer>
    </div>
  );
}