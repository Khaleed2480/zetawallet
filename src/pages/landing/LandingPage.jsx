import { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ShieldCheck, MessageSquare, Eye, ChevronDown, PanelRight, AppWindow, LayoutDashboard } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { cn } from "@/lib/cn";

const steps = [
  ["01", "Connect your wallet", "Connect an existing wallet today. A built-in ZetaWallet wallet is on the roadmap."],
  ["02", "Chat with your wallet", "Ask about balances, fees and permissions in plain language."],
  ["03", "Review before you sign", "See what a transaction or approval does before you touch Approve."],
  ["04", "Approve in your wallet", "You make the final decision. The AI never signs for you."],
];

const features = [
  [MessageSquare, "Talk to your wallet", "Ask questions and get guided into the right screen, with details prefilled."],
  [Eye, "Understand every transaction", "Plain-language explanations of fees, swaps and contract calls."],
  [ShieldCheck, "Permission watch", "See which contracts can spend your tokens, and revoke the risky ones."],
  [Sparkles, "Learn as you go", "A built-in DeFi learning centre, with an Ask AI button on every topic."],
];

const surfaces = [
  [AppWindow, "Popup", "Quick balance, send and receive, one click from the toolbar."],
  [PanelRight, "Side panel", "Ask the AI while you browse any DeFi site."],
  [LayoutDashboard, "Full dashboard", "Assets, approvals, security and the Gno.land explorer."],
];

const faqs = [
  ["Does the AI send or sign transactions for me?", "No. The AI explains and guides. Every transaction is reviewed and approved by you in your wallet."],
  ["Can I use a wallet I already have?", "Yes. You can connect an existing wallet such as MetaMask. A built-in wallet and Gno.land signing through Adena are planned."],
  ["Does ZetaWallet say a transaction is safe?", "No. It shows observations like 'No issues detected', 'Review advised' or 'High risk'. These are not guarantees, so always check the details yourself."],
  ["How does Gno.land fit in?", "ZetaWallet is built to explain Gno.land realm calls the same way it explains Ethereum contracts. The live connection is still being built."],
  ["Is my data private?", "Your private keys never leave your wallet. The AI only receives public information such as your address and balances."],
];

function Faq({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-line">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium">
        {q}
        <ChevronDown size={16} className={cn("shrink-0 text-muted transition-transform", open && "rotate-180")} />
      </button>
      {open && <p className="pb-4 text-sm leading-relaxed text-muted">{a}</p>}
    </div>
  );
}

function ChatPreview() {
  return (
    <Card className="w-full max-w-md p-4 shadow-2xl">
      <p className="flex items-center gap-2 text-xs font-semibold"><Sparkles size={13} className="text-accent" /> ZetaWallet AI</p>
      <div className="mt-4 space-y-3 text-sm">
        <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-accent px-3.5 py-2.5 font-medium text-black">
          I want to send 20 USDC
        </div>
        <div className="max-w-[90%] rounded-2xl rounded-tl-md border border-line bg-surface px-3.5 py-2.5 text-xs leading-relaxed">
          I can open Send with 20 USDC filled in. You add the recipient and review the fee, then approve in your wallet.
          <span className="mt-2 flex w-fit items-center gap-1 rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1 font-semibold text-accent">
            Send 20 USDC →
          </span>
        </div>
      </div>
      <p className="mt-4 text-[11px] text-muted">Illustration of the experience.</p>
    </Card>
  );
}

export default function LandingPage() {
  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:py-24 lg:grid-cols-2">
        <div>
          <p className="text-sm text-accent">Your Wallet. Your AI. Your Control.</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Meet the Wallet You Can Talk To.
          </h1>
          <p className="mt-5 max-w-xl text-muted">
            Manage your assets, understand your transactions and explore DeFi with an AI-powered wallet built for Google Chrome.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button as={Link} to="/app" size="lg">Open Dashboard</Button>
            <Button as={Link} to="/onboarding" variant="secondary" size="lg">Install Extension</Button>
            <Button as="a" href="#features" variant="ghost" size="lg">Explore Features</Button>
          </div>
          <p className="mt-4 text-xs text-muted">Development build. The Chrome Web Store version is not published yet.</p>
        </div>
        <div className="flex justify-center lg:justify-end"><ChatPreview /></div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-semibold tracking-tight">One product, three surfaces</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {surfaces.map(([Icon, t, d]) => (
            <Card key={t} className="p-5">
              <Icon size={18} className="text-accent" />
              <h3 className="mt-3 text-sm font-semibold">{t}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">{d}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
        <h2 className="text-2xl font-semibold tracking-tight">Built around understanding</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {features.map(([Icon, t, d]) => (
            <Card key={t} className="p-5">
              <Icon size={18} className="text-accent" />
              <h3 className="mt-3 text-sm font-semibold">{t}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">{d}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
        <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([n, t, d]) => (
            <Card key={n} className="p-5">
              <p className="font-mono text-xs text-accent">{n}</p>
              <h3 className="mt-2 text-sm font-semibold">{t}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">{d}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <Card className="p-6 md:p-8">
          <ShieldCheck size={20} className="text-accent" />
          <h2 className="mt-3 text-2xl font-semibold tracking-tight">Security and control stay with you</h2>
          <ul className="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2">
            <li>The AI never signs or sends anything.</li>
            <li>Private keys and recovery phrases are never shared with the AI.</li>
            <li>Every transaction is approved in your wallet.</li>
            <li>Risk labels are observations, never guarantees.</li>
          </ul>
        </Card>
      </section>

      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-12">
        <h2 className="text-2xl font-semibold tracking-tight">Frequently asked questions</h2>
        <div className="mt-4 border-t border-line">
          {faqs.map(([q, a]) => <Faq key={q} q={q} a={a} />)}
        </div>
      </section>
    </div>
  );
}