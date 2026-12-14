import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles, ShieldCheck, MessageSquare, Eye, ChevronDown, ArrowUpRight, ArrowDownLeft, Repeat,
  Wallet, FileSearch, Lock, BookOpen, Compass, PanelRight, LayoutDashboard, CircleCheck, CircleDashed,
} from "lucide-react";
import { cn } from "@/lib/cn";

const steps = [
  ["01", "Create your wallet", "Set a password and write down your recovery phrase. Your keys stay encrypted on your device."],
  ["02", "Chat with your wallet", "Ask about balances, fees and permissions in plain language."],
  ["03", "Review before you sign", "See what a transaction does before you approve it."],
  ["04", "Approve it yourself", "You make the final decision. The AI never signs for you."],
];

const features = [
  [MessageSquare, "Talk to your wallet", "Ask questions and get taken to the right screen, with the details filled in."],
  [Eye, "Understand every transaction", "Plain-language explanations of fees, transfers and contract calls."],
  [ShieldCheck, "Permission watch", "See what can act on your funds, and act on anything that looks wrong."],
  [Sparkles, "Learn as you go", "A built-in learning centre, with an Ask AI button on every topic."],
];

const abilities = [
  [Wallet, "Your own wallet", "Create or import a wallet that lives on your device, locked by your password."],
  [ArrowUpRight, "Send and receive", "Share your address to receive. Review the fee and recipient before you send."],
  [FileSearch, "Readable history", "Every transfer with its status, sender, recipient and fee."],
  [Lock, "Security centre", "Observations labelled no issues detected, review advised or high risk."],
  [BookOpen, "Learning centre", "Short guides on gas, allowances, swaps and staking."],
  [Compass, "Gno.land explorer", "Network status and realms on the Onyx testnet."],
];

const prompts = [
  "What's my balance?",
  "Explain my last transaction",
  "What is a gas fee?",
  "What does approving a contract do?",
  "How do I send crypto?",
  "What is a realm on Gno.land?",
];

const surfaces = [
  [PanelRight, "Side panel", "Open Zetora Wallet beside any page while you browse."],
  [LayoutDashboard, "Full dashboard", "Assets, history, security and the explorer in a full tab."],
];

const status = [
  [true, "Create or import a wallet on your device"],
  [true, "GNOT balance and activity on the Onyx testnet"],
  [true, "Receive, transaction history and the learning centre"],
  [false, "Sending GNOT from the wallet (in progress)"],
  [false, "Live AI answers. The chat gives labelled demo replies for now."],
  [false, "Swaps and token approvals"],
];

const faqs = [
  ["Does the AI send or sign transactions for me?", "No. The AI explains and guides. Every transaction is reviewed and approved by you."],
  ["Where are my keys kept?", "Encrypted on your device with your password. They are never sent to the AI or to our servers."],
  ["Is it safe to use with real money?", "No. Zetora Wallet is a testnet prototype, so every balance in it is test coins with no real value. Do not use it with real funds."],
  ["Does it say a transaction is safe?", "No. It shows observations like 'No issues detected', 'Review advised' or 'High risk'. These are not guarantees, so always check the details yourself."],
  ["How does Gno.land fit in?", "Zetora Wallet runs on the Gno.land Onyx testnet. It is built to explain realm calls the way other wallets explain contract calls."],
  ["What if I forget my password?", "Restore your wallet with your recovery phrase. We cannot recover it for you, so keep the phrase somewhere safe."],
  ["Where do I get test coins?", "From the Gno.land faucet at faucet.gno.land. Choose the Onyx faucet and paste your wallet address."],
  ["Which browsers does the extension work in?", "Chrome on desktop, version 114 or newer. Chrome on phones does not support extensions."],
];

const pill = "inline-flex h-14 items-center justify-center rounded-full px-8 text-base font-semibold transition-all hover:opacity-85";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Reveal({ as: Tag = "div", v = "up", delay = 0, className, children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced()) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} data-v={v} style={{ "--d": `${delay}ms` }} className={cn("reveal", shown && "in", className)} {...rest}>
      {children}
    </Tag>
  );
}

function useStickyProgress(ref, topOffset = 64) {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const scrollable = r.height - (window.innerHeight - topOffset);
      setP(scrollable > 0 ? Math.min(1, Math.max(0, (topOffset - r.top) / scrollable)) : 0);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref, topOffset]);
  return p;
}

function AppMockup() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-3 rotate-[4deg] rounded-[2.5rem] bg-gradient-to-br from-[#fb923c] via-[#f97316] to-[#ef4444]" />
      <div className="lift relative rounded-[2rem] bg-[#0b0b0b] p-5 text-[#f5f5f5] shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-[#202020] px-4 py-2 text-sm">Account 1 ▾</span>
          <span className="font-mono text-xs text-[#a3a3a3]">g1rr06…tclm</span>
        </div>
        <p className="mt-6 text-5xl font-extrabold tracking-tight">100 GNOT</p>
        <p className="mt-1 text-sm text-[#a3a3a3]">Onyx testnet</p>

        <div className="mt-6 grid grid-cols-4 gap-2 text-xs">
          {[[ArrowUpRight, "Send"], [ArrowDownLeft, "Receive"], [Repeat, "Swap"], [Sparkles, "Ask AI"]].map(([Icon, label]) => (
            <div key={label} className="flex flex-col items-center gap-1.5 rounded-2xl bg-[#171717] py-3">
              <Icon size={16} className={label === "Ask AI" ? "text-[#f97316]" : ""} />
              {label}
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-2 text-sm">
          <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-[#f97316] px-3.5 py-2 font-medium text-black">
            Send 20 GNOT to my friend
          </div>
          <div className="max-w-[92%] rounded-2xl rounded-tl-md bg-[#171717] px-3.5 py-2.5 text-xs leading-relaxed">
            I can open Send with 20 GNOT filled in. You add the address, check the fee and approve.
          </div>
        </div>
      </div>
      <p className="mt-4 text-center text-[11px] text-muted">Illustration of the experience.</p>
    </div>
  );
}

function ScrollCircle() {
  const ref = useRef(null);
  const p = useStickyProgress(ref);
  const n = steps.length;
  const gap = 360 / n;
  const sweep = (n - 1) * gap;
  const active = Math.round(p * (n - 1));
  const [num, title, text] = steps[active];
  const radius = 41;

  return (
    <>
      <div ref={ref} className="relative hidden md:block" style={{ height: `calc(100dvh - 4rem + ${(n - 1) * 70}vh)` }}>
        <div className="sticky top-16 flex h-[calc(100dvh-4rem)] flex-col items-center justify-center">
          <h2 className="text-center text-3xl font-extrabold tracking-tight md:text-4xl">How it works.</h2>
          <p className="mt-1 text-sm text-muted">Keep scrolling. The circle turns through each step.</p>

          <div className="relative mt-4 aspect-square" style={{ width: "min(540px, calc(100dvh - 13rem), 90vw)" }}>
            <div className="absolute inset-[12%] rounded-full border-2 border-dashed border-ink/70" style={{ transform: `rotate(${p * 360}deg)` }} />
            <div className="absolute inset-[3%] rounded-full border-2 border-dashed border-ink/20" style={{ transform: `rotate(${-p * 360}deg)` }} />

            {steps.map(([sNum, label], i) => {
              const a = ((i * gap - p * sweep) * Math.PI) / 180;
              const isActive = i === active;
              return (
                <div
                  key={sNum}
                  style={{
                    left: `${50 + radius * Math.sin(a)}%`,
                    top: `${50 - radius * Math.cos(a)}%`,
                    transform: `translate(-50%, -50%) scale(${isActive ? 1.08 : 1})`,
                  }}
                  className={cn(
                    "absolute w-36 rounded-xl border bg-card p-3 text-center font-mono text-[11px] leading-snug",
                    isActive ? "border-accent bg-accent/10" : "border-ink/60"
                  )}
                >
                  <span className={cn("mx-auto mb-1.5 grid h-7 w-7 place-items-center rounded-md text-xs font-bold", isActive ? "bg-accent text-black" : "bg-ink text-bg")}>
                    {sNum}
                  </span>
                  {label}
                </div>
              );
            })}

            <div className="absolute inset-[25%] flex flex-col items-center justify-center px-2 text-center font-mono">
              <p className="text-[11px] text-accent">STEP {num} OF 0{n}</p>
              <h3 className="mt-1 text-lg font-bold leading-tight">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted">{text}</p>
              <div className="mt-3 flex gap-1.5">
                {steps.map((_, i) => (
                  <span key={i} className={cn("h-1.5 w-1.5 rounded-full", i === active ? "bg-accent" : "bg-ink/25")} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:hidden">
        <h2 className="text-center text-3xl font-extrabold tracking-tight">How it works.</h2>
        <div className="mt-6 grid gap-3">
          {steps.map(([sNum, label, desc], i) => (
            <Reveal key={sNum} delay={i * 80}>
              <div className="rounded-xl border border-line bg-card p-4">
                <p className="font-mono text-xs text-accent">{sNum}</p>
                <h3 className="mt-1 text-sm font-semibold">{label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </>
  );
}

function Faqs() {
  const [open, setOpen] = useState(0);
  return (
    <div className="mt-8 border-t border-line">
      {faqs.map(([q, a], i) => (
        <Reveal key={q} delay={i * 50} className="border-b border-line">
          <button
            onClick={() => setOpen(open === i ? -1 : i)}
            aria-expanded={open === i}
            className="flex w-full items-center gap-4 py-5 text-left transition-colors hover:text-accent"
          >
            <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1 text-base font-semibold">{q}</span>
            <ChevronDown size={18} className={cn("shrink-0 text-muted transition-transform duration-300", open === i && "rotate-180")} />
          </button>
          <div className={cn("grid transition-[grid-template-rows] duration-300", open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
            <div className="overflow-hidden">
              <p className="max-w-2xl pb-5 pl-9 pr-8 text-sm leading-relaxed text-muted">{a}</p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="overflow-x-clip">
      <section className="hero-gradient relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:py-24 lg:grid-cols-2">
          <div>
            <p className="fade-up text-sm font-medium text-accent">Your Wallet. Your AI. Your Control.</p>
            <h1 className="fade-up mt-4 text-[clamp(3.2rem,9vw,6.5rem)] font-extrabold leading-[0.9] tracking-tighter" style={{ animationDelay: "80ms" }}>
              Meet the wallet you can talk to.
            </h1>
            <p className="fade-up mt-6 max-w-lg text-lg text-ink/80" style={{ animationDelay: "160ms" }}>
              The self-custodial wallet with an AI that explains every balance, fee and permission before you approve.
            </p>
            <div className="fade-up mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "240ms" }}>
              <Link to="/app" className={cn(pill, "bg-ink text-bg")}>Open Dashboard</Link>
              <Link to="/onboarding" className={cn(pill, "border-2 border-ink text-ink hover:bg-ink hover:text-bg")}>Create wallet</Link>
            </div>
            <p className="fade-up mt-4 text-xs text-muted" style={{ animationDelay: "320ms" }}>
              Testnet only. The Chrome Web Store version is not published yet.
            </p>
          </div>
          <div className="fade-up" style={{ animationDelay: "200ms" }}>
            <AppMockup />
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-center sm:grid-cols-3">
          {[
            ["Self-custodial", "Keys encrypted on your device"],
            ["AI that explains", "It never signs or sends for you"],
            ["Built on Gno.land", "Running on the Onyx testnet"],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 100}>
              <p className="text-lg font-extrabold tracking-tight">{t}</p>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <Reveal><h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Built around understanding.</h2></Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {features.map(([Icon, t, d], i) => (
            <Reveal key={t} v={i % 2 ? "right" : "left"} delay={i * 80}>
              <div className="lift h-full rounded-2xl border border-line bg-card p-6">
                <Icon size={20} className="text-accent" />
                <h3 className="mt-4 text-base font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <Reveal><h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">What you can do.</h2></Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {abilities.map(([Icon, t, d], i) => (
            <Reveal key={t} delay={(i % 3) * 100}>
              <div className="lift h-full rounded-2xl border border-line bg-card p-6">
                <Icon size={20} className="text-accent" />
                <h3 className="mt-4 text-base font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="how" className="dots-bg scroll-mt-16 border-y border-line py-10 md:py-0">
        <ScrollCircle />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <Reveal v="left">
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Ask it anything.</h2>
            <p className="mt-3 max-w-md text-muted">
              Skip the menus. Ask in plain language and the wallet takes you to the right screen, with the details filled in.
            </p>
          </Reveal>
          <div className="flex flex-wrap gap-2">
            {prompts.map((q, i) => (
              <Reveal key={q} v="zoom" delay={i * 70}>
                <span className="lift inline-block rounded-full border border-line bg-card px-4 py-2 text-sm">{q}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <Reveal><h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Wherever you browse.</h2></Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {surfaces.map(([Icon, t, d], i) => (
            <Reveal key={t} delay={i * 100}>
              <div className="lift h-full rounded-2xl border border-line bg-card p-6">
                <Icon size={20} className="text-accent" />
                <h3 className="mt-4 text-base font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <Reveal v="zoom">
          <div className="rounded-3xl border border-line bg-card p-8 md:p-12">
            <Compass size={24} className="text-accent" />
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">Built on Gno.land.</h2>
            <p className="mt-3 max-w-2xl text-muted">
              Gno.land runs smart contracts written in Gno, called realms. Zetora Wallet is designed to read a realm call
              and explain it in plain language before you sign it. Today it runs on the Onyx testnet, with test coins that
              have no real value.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <Reveal><h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">What works today.</h2></Reveal>
        <p className="mt-2 text-sm text-muted">An honest list. This is a prototype.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {status.map(([done, text], i) => (
            <Reveal as="li" key={text} v="left" delay={i * 70}>
              <div className="flex items-start gap-3 rounded-xl border border-line bg-card p-4 text-sm">
                {done ? <CircleCheck size={18} className="mt-0.5 shrink-0 text-success" /> : <CircleDashed size={18} className="mt-0.5 shrink-0 text-muted" />}
                <span>{text}</span>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <Reveal v="zoom">
          <div className="rounded-3xl bg-ink p-8 text-bg md:p-12">
            <ShieldCheck size={24} className="text-accent" />
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">Security and control stay with you.</h2>
            <ul className="mt-6 grid gap-3 text-sm opacity-80 sm:grid-cols-2">
              <li>The AI never signs or sends anything.</li>
              <li>Your keys and recovery phrase are never shared with the AI.</li>
              <li>You approve every transaction yourself.</li>
              <li>Risk labels are observations, never guarantees.</li>
            </ul>
          </div>
        </Reveal>
      </section>

      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-14">
        <Reveal>
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Frequently asked questions.</h2>
          <p className="mt-2 text-sm text-muted">Straight answers, including what does not work yet.</p>
        </Reveal>
        <Faqs />
        <Reveal delay={100}>
          <p className="mt-8 text-sm text-muted">
            Still curious? <Link to="/app/assistant" className="font-semibold text-accent hover:underline">Ask the AI assistant</Link>.
          </p>
        </Reveal>
      </section>
    </div>
  );
}