import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles, ShieldCheck, ChevronDown, ArrowUpRight, ArrowDownLeft, Repeat,
  Wallet, FileSearch, Lock, BookOpen, Compass, CircleCheck, CircleDashed,
} from "lucide-react";
import { cn } from "@/lib/cn";

/* ---------------- content ---------------- */
const steps = [
  ["01", "Create your wallet", "Set a password and write down your recovery phrase. Your keys stay encrypted on your device."],
  ["02", "Chat with your wallet", "Ask about balances, fees and permissions in plain language."],
  ["03", "Review before you sign", "See what a transaction does before you approve it."],
  ["04", "Approve it yourself", "You make the final decision. The AI never signs for you."],
];

const features = [
  ["01", "Talk to your wallet", "Ask a question and get taken to the right screen, with the details already filled in."],
  ["02", "Understand every transaction", "Fees, transfers and contract calls explained in plain language before you approve."],
  ["03", "Watch your permissions", "See what can act on your funds, and act on anything that looks wrong."],
  ["04", "Learn as you go", "A built-in learning centre, with an Ask AI button on every topic."],
];

const abilities = [
  [Wallet, "Your own wallet", "Create or import a wallet that lives on your device, locked by your password."],
  [ArrowUpRight, "Send and receive", "Share your address to receive. Review the fee and recipient before you send."],
  [FileSearch, "Readable history", "Every transfer with its status, sender, recipient and fee."],
  [Lock, "Security centre", "Observations labelled no issues detected, review advised or high risk."],
  [BookOpen, "Learning centre", "Short guides on gas, allowances, swaps and staking."],
  [Compass, "Gno.land explorer", "Network status and realms on the Onyx testnet."],
];

const promptsA = ["What's my balance?", "Explain my last transaction", "What is a gas fee?", "How do I send crypto?"];
const promptsB = ["What does approving a contract do?", "What is a realm on Gno.land?", "Show my recent activity", "Is this address new to me?"];

// state: "done" | "progress" | "later"
const status = [
  ["done", "Create or import a wallet on your device"],
  ["done", "GNOT balance and transaction history on the Onyx testnet"],
  ["done", "Send and receive GNOT, with a QR code for your address"],
  ["done", "AI assistant that answers questions about your wallet, fees and Gno.land"],
  ["done", "Gno.land realm explorer and the learning centre"],
  ["progress", "Chat with your wallet over iMessage"],
  ["later", "Swaps and token approvals on Gno.land"],
];

// [short label for the wheel, question, answer]
const faqs = [
  ["AI signing", "Does the AI send or sign transactions for me?", "No. The AI explains and guides. Every transaction is reviewed and approved by you."],
  ["Your keys", "Where are my keys kept?", "Encrypted on your device with your password. They are never sent to the AI or to our servers."],
  ["Real money", "Is it safe to use with real money?", "No. Zetora Wallet is a testnet prototype, so every balance in it is test coins with no real value. Do not use it with real funds."],
  ["Risk labels", "Does it say a transaction is safe?", "No. It shows observations like No issues detected, Review advised or High risk. They are not guarantees, so always check the details yourself."],
  ["Gno.land", "How does Gno.land fit in?", "Zetora Wallet runs on the Gno.land Onyx testnet. It is built to explain realm calls the way other wallets explain contract calls."],
  ["Password", "What if I forget my password?", "Restore your wallet with your recovery phrase. We cannot recover it for you, so keep the phrase somewhere safe."],
  ["Test coins", "Where do I get test coins?", "From the Gno.land faucet at faucet.gno.land. Choose the Onyx faucet and paste your wallet address."],
  ["Browsers", "Which browsers does the extension work in?", "Chrome on desktop, version 114 or newer. Chrome on phones does not support extensions."],
];

const outline = { WebkitTextStroke: "1.5px var(--color-ink)", color: "transparent" };
const pill = "inline-flex h-14 items-center justify-center rounded-full px-8 text-base font-semibold transition-all hover:opacity-85";

/* ---------------- motion helpers ---------------- */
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

// 0 -> 1 while an element travels through the viewport
function useViewProgress(ref) {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      setP(Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))));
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
  }, [ref]);
  return p;
}

// 0 -> 1 while a tall section scrolls past its pinned (sticky) content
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

// Scrolls the page so a pinned section lands on a given step
function jumpTo(ref, i, n, topOffset = 64) {
  const el = ref.current;
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const scrollable = el.offsetHeight - (window.innerHeight - topOffset);
  window.scrollTo({ top: top - topOffset + (i / (n - 1)) * scrollable, behavior: "smooth" });
}

/* ---------------- pieces ---------------- */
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

// Features: the page scrolls down, the panels slide in across the screen
function FeatureTrack() {
  const ref = useRef(null);
  const p = useStickyProgress(ref);
  const n = features.length;

  return (
    <>
      <div ref={ref} id="features" className="relative hidden scroll-mt-16 md:block" style={{ height: `calc(100dvh - 4rem + ${(n - 1) * 60}vh)` }}>
        <div className="sticky top-16 flex h-[calc(100dvh-4rem)] flex-col justify-center overflow-hidden">
          <div className="mx-auto w-full max-w-6xl px-4">
            <h2 className="text-4xl font-extrabold tracking-tighter md:text-6xl">Built around understanding.</h2>
            <div className="mt-6 h-px w-full bg-ink/15">
              <div className="h-px origin-left bg-accent" style={{ transform: `scaleX(${p})` }} />
            </div>
          </div>

          <div
            className="mt-14 flex w-max gap-16 will-change-transform"
            style={{
              paddingInline: "max(1rem, calc((100vw - 72rem) / 2 + 1rem))",
              transform: `translateX(calc(${-p} * (100% - 100vw)))`,
            }}
          >
            {features.map(([num, title, text]) => (
              <div key={num} className="w-[min(80vw,480px)] shrink-0">
                <p className="text-8xl font-extrabold leading-none md:text-9xl" style={outline}>{num}</p>
                <h3 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">{title}</h3>
                <p className="mt-3 max-w-sm text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div id="features-mobile" className="space-y-10 px-4 py-14 md:hidden">
        <h2 className="text-4xl font-extrabold tracking-tighter">Built around understanding.</h2>
        {features.map(([num, title, text]) => (
          <Reveal key={num}>
            <p className="text-6xl font-extrabold leading-none" style={outline}>{num}</p>
            <h3 className="mt-2 text-2xl font-extrabold tracking-tight">{title}</h3>
            <p className="mt-2 text-sm text-muted">{text}</p>
          </Reveal>
        ))}
      </div>
    </>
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
          <h2 className="text-center text-3xl font-extrabold tracking-tight md:text-5xl">How it works.</h2>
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
                    transform: `translate(-50%, -50%) scale(${isActive ? 1.15 : 0.95})`,
                    transition: "transform 0.3s ease",
                  }}
                  className="absolute w-32 text-center font-mono"
                >
                  <p className={cn("text-4xl font-extrabold", isActive && "text-accent")} style={isActive ? undefined : outline}>{sNum}</p>
                  <p className={cn("mt-1 text-[11px] leading-snug", isActive ? "font-semibold text-ink" : "text-muted")}>{label}</p>
                </div>
              );
            })}

            <div className="absolute inset-[25%] flex flex-col items-center justify-center px-2 text-center font-mono">
              <p className="text-[11px] text-accent">STEP {num} OF 0{n}</p>
              <h3 className="mt-1 text-xl font-bold leading-tight">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted">{text}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-8 px-4 md:hidden">
        <h2 className="text-center text-3xl font-extrabold tracking-tight">How it works.</h2>
        {steps.map(([sNum, label, desc]) => (
          <Reveal key={sNum}>
            <p className="text-5xl font-extrabold" style={outline}>{sNum}</p>
            <h3 className="mt-1 text-xl font-bold">{label}</h3>
            <p className="mt-1 text-sm text-muted">{desc}</p>
          </Reveal>
        ))}
      </div>
    </>
  );
}

// "Ask it anything": two lines of big text that drift sideways as you scroll
function PromptRows() {
  const ref = useRef(null);
  const p = useViewProgress(ref);
  const x = (p - 0.5) * 700;
  const row = (items) => [...items, ...items, ...items];
  const cls = "inline-flex gap-12 whitespace-nowrap text-3xl font-bold tracking-tight md:text-6xl";
  return (
    <div ref={ref} className="space-y-6 overflow-hidden py-10">
      <div className={cls} style={{ transform: `translateX(${-x - 600}px)` }}>
        {row(promptsA).map((t, i) => <span key={i}>{t} <span className="text-accent">·</span></span>)}
      </div>
      <div className={cls} style={{ transform: `translateX(${x - 1200}px)`, ...outline }}>
        {row(promptsB).map((t, i) => <span key={i}>{t} ·</span>)}
      </div>
    </div>
  );
}

// FAQ: questions sit around a circle that turns as you scroll
function FaqWheel() {
  const ref = useRef(null);
  const p = useStickyProgress(ref);
  const n = faqs.length;
  const gap = 360 / n;
  const sweep = (n - 1) * gap;
  const active = Math.round(p * (n - 1));
  const [, question, answer] = faqs[active];
  const radius = 42;

  return (
    <>
      <div ref={ref} className="relative hidden md:block" style={{ height: `calc(100dvh - 4rem + ${(n - 1) * 45}vh)` }}>
        <div className="sticky top-16 flex h-[calc(100dvh-4rem)] flex-col items-center justify-center">
          <h2 className="text-center text-3xl font-extrabold tracking-tighter md:text-5xl">Frequently asked questions.</h2>
          <p className="mt-1 text-sm text-muted">Scroll to turn the wheel, or click a question.</p>

          <div className="relative mt-4 aspect-square" style={{ width: "min(620px, calc(100dvh - 12rem), 92vw)" }}>
            <div className="absolute inset-[10%] rounded-full border border-ink/20" />
            <div className="absolute inset-[16%] rounded-full border-2 border-dashed border-ink/50" style={{ transform: `rotate(${p * 360}deg)` }} />

            {faqs.map(([label], i) => {
              const a = ((i * gap - p * sweep) * Math.PI) / 180;
              const isActive = i === active;
              return (
                <button
                  key={label}
                  onClick={() => jumpTo(ref, i, n)}
                  style={{
                    left: `${50 + radius * Math.sin(a)}%`,
                    top: `${50 - radius * Math.cos(a)}%`,
                    transform: `translate(-50%, -50%) scale(${isActive ? 1.2 : 0.92})`,
                    transition: "transform 0.3s ease",
                  }}
                  className="absolute w-24 text-center font-mono"
                  aria-label={faqs[i][1]}
                >
                  <span className={cn("block text-3xl font-extrabold", isActive && "text-accent")} style={isActive ? undefined : outline}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={cn("mt-0.5 block text-[10px] leading-tight", isActive ? "font-semibold text-ink" : "text-muted")}>{label}</span>
                </button>
              );
            })}

            <div className="absolute inset-[21%] flex flex-col items-center justify-center px-2 text-center">
              <p className="font-mono text-[11px] text-accent">QUESTION {String(active + 1).padStart(2, "0")} OF {String(n).padStart(2, "0")}</p>
              <h3 className="mt-2 text-lg font-bold leading-tight">{question}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted">{answer}</p>
            </div>
          </div>
        </div>
      </div>

      <MobileFaqs />
    </>
  );
}

function MobileFaqs() {
  const [open, setOpen] = useState(0);
  return (
    <div className="px-4 py-14 md:hidden">
      <h2 className="text-4xl font-extrabold tracking-tighter">Frequently asked questions.</h2>
      <div className="mt-6 border-t border-line">
        {faqs.map(([, q, a], i) => (
          <div key={q} className="border-b border-line">
            <button
              onClick={() => setOpen(open === i ? -1 : i)}
              aria-expanded={open === i}
              className="flex w-full items-center gap-3 py-4 text-left"
            >
              <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex-1 text-sm font-semibold">{q}</span>
              <ChevronDown size={16} className={cn("shrink-0 text-muted transition-transform duration-300", open === i && "rotate-180")} />
            </button>
            <div className={cn("grid transition-[grid-template-rows] duration-300", open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <div className="overflow-hidden">
                <p className="pb-4 pl-7 text-sm leading-relaxed text-muted">{a}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- page ---------------- */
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

      <section className="border-y border-line">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-center sm:grid-cols-3">
          {[
            ["Self-custodial", "Keys encrypted on your device"],
            ["AI that explains", "It never signs or sends for you"],
            ["Built on Gno.land", "Running on the Onyx testnet"],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 100}>
              <p className="text-xl font-extrabold tracking-tight">{t}</p>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <FeatureTrack />

      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal v="blur"><h2 className="text-4xl font-extrabold tracking-tighter md:text-6xl">What you can do.</h2></Reveal>
        <div className="mt-10 grid gap-x-16 md:grid-cols-2">
          {abilities.map(([Icon, t, d], i) => (
            <Reveal key={t} v={i % 2 ? "right" : "left"} delay={(i % 2) * 80} className="flex gap-4 border-t border-line py-7">
              <Icon size={24} className="mt-1 shrink-0 text-accent" />
              <div>
                <h3 className="text-xl font-bold">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="how" className="dots-bg scroll-mt-16 border-y border-line py-10 md:py-0">
        <ScrollCircle />
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal v="blur"><h2 className="text-4xl font-extrabold tracking-tighter md:text-6xl">Ask it anything.</h2></Reveal>
          <Reveal delay={120}><p className="mt-4 max-w-md text-muted">Skip the menus. Ask in plain language and the wallet takes you to the right screen.</p></Reveal>
        </div>
        <PromptRows />
      </section>

      <section className="hero-gradient border-y border-line py-24">
        <div className="mx-auto max-w-5xl px-4">
          <Reveal><p className="text-sm font-medium text-accent">Built on Gno.land</p></Reveal>
          <Reveal v="blur" delay={100}>
            <p className="mt-5 text-3xl font-extrabold leading-[1.15] tracking-tight md:text-6xl">
              Smart contracts written in Gno are called realms. Zetora Wallet is built to read a realm call and explain it
              in plain language before you sign it.
            </p>
          </Reveal>
          <Reveal delay={200}><p className="mt-6 max-w-xl text-sm text-muted">Today it runs on the Onyx testnet, with test coins that have no real value.</p></Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-20">
        <Reveal v="blur"><h2 className="text-4xl font-extrabold tracking-tighter md:text-6xl">What works today.</h2></Reveal>
        <p className="mt-3 text-sm text-muted">An honest list. This is a prototype.</p>
        <ul className="mt-8 border-t border-line">
          {status.map(([done, text], i) => (
            <Reveal as="li" key={text} v="left" delay={i * 60} className="flex items-center gap-4 border-b border-line py-4">
              {done ? <CircleCheck size={20} className="shrink-0 text-success" /> : <CircleDashed size={20} className="shrink-0 text-muted" />}
              <span className={cn("text-base", !done && "text-muted")}>{text}</span>
              <span className="ml-auto shrink-0 text-xs text-muted">{done ? "Working" : "In progress"}</span>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="bg-ink py-24 text-bg">
        <div className="mx-auto max-w-6xl space-y-4 px-4">
          <ShieldCheck size={28} className="text-accent" />
          <Reveal v="blur"><p className="text-4xl font-extrabold leading-none tracking-tighter md:text-7xl">The AI <span className="text-accent">never signs.</span></p></Reveal>
          <Reveal v="blur" delay={100}><p className="text-4xl font-extrabold leading-none tracking-tighter md:text-7xl">Your keys <span className="text-accent">stay with you.</span></p></Reveal>
          <Reveal v="blur" delay={200}><p className="text-4xl font-extrabold leading-none tracking-tighter md:text-7xl">You <span className="text-accent">approve</span> everything.</p></Reveal>
          <Reveal delay={300}><p className="pt-4 text-sm opacity-70">Risk labels are observations, never guarantees.</p></Reveal>
        </div>
      </section>

      <section id="faq" className="scroll-mt-16">
        <FaqWheel />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 text-center">
        <Reveal v="zoom">
          <h2 className="text-4xl font-extrabold leading-[0.95] tracking-tighter md:text-7xl">Ready to talk to your wallet?</h2>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/onboarding" className={cn(pill, "bg-ink text-bg")}>Create wallet</Link>
            <Link to="/app" className={cn(pill, "border-2 border-ink text-ink hover:bg-ink hover:text-bg")}>Open Dashboard</Link>
          </div>
          <p className="mt-6 text-sm text-muted">
            Still curious? <Link to="/app/assistant" className="font-semibold text-accent hover:underline">Ask the AI assistant</Link>.
          </p>
        </Reveal>
      </section>
    </div>
  );
}