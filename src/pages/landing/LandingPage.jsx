import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown, CircleCheck, CircleDashed, Wallet, ArrowUpRight, FileSearch, Lock, BookOpen, Compass,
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
  ["Talk to your wallet", "Ask a question and get taken to the right screen, with the details already filled in."],
  ["Understand every transaction", "Fees, transfers and contract calls explained in plain language."],
  ["Watch your permissions", "See what can act on your funds, and act on anything that looks wrong."],
  ["Learn as you go", "A built-in learning centre, with an Ask AI button on every topic."],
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
const promptsB = ["What does approving a contract do?", "What is a realm on Gno.land?", "Is this address new to me?", "Show my recent activity"];
const typed = ["Send 20 GNOT to my friend", "What is a gas fee?", "Explain my last transaction", "What's my balance?"];
const marquee = ["Self-custodial", "AI that explains", "Built on Gno.land", "You approve everything"];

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
  ["Where are my keys kept?", "Encrypted on your device with your password. They are never sent to the AI or to our servers. Zetora Wallet is testnet only for now, so do not use it with real funds."],
  ["Does Zetora Wallet say a transaction is safe?", "No. It shows observations like 'No issues detected', 'Review advised' or 'High risk'. These are not guarantees, so always check the details yourself."],
  ["How does Gno.land fit in?", "Zetora Wallet runs on the Gno.land Onyx testnet. It is built to explain realm calls the way other wallets explain contract calls."],
  ["What if I forget my password?", "Restore your wallet with your recovery phrase. We cannot recover it for you, so keep the phrase somewhere safe."],
  ["Is it ready for real money?", "No. It is a testnet prototype. Treat every balance in it as test coins."],
];

const gnoText =
  "Gno.land runs smart contracts written in Gno, called realms. Zetora Wallet is built to read a realm call and explain it in plain language before you sign it. Today it runs on the Onyx testnet, with test coins that have no real value.";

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
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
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

function Words({ text, delay = 0, className }) {
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="word-mask" aria-hidden="true">
          <span className="word-in" style={{ "--d": `${delay + i * 90}ms` }}>{w}&nbsp;</span>
        </span>
      ))}
    </span>
  );
}

function Typed({ lines }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [del, setDel] = useState(false);
  useEffect(() => {
    if (reduced()) {
      setN(lines[0].length);
      return;
    }
    const line = lines[i];
    let t;
    if (!del && n < line.length) t = setTimeout(() => setN(n + 1), 55);
    else if (!del) t = setTimeout(() => setDel(true), 1600);
    else if (n > 0) t = setTimeout(() => setN(n - 1), 25);
    else {
      setDel(false);
      setI((i + 1) % lines.length);
    }
    return () => clearTimeout(t);
  }, [n, del, i, lines]);
  return <span>{lines[i].slice(0, n)}<span className="caret text-accent">|</span></span>;
}

function useCountUp(target) {
  const ref = useRef(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced()) {
      setV(target);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / 1400);
          setV(Math.round(target * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target]);
  return [ref, v];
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

/* ---------------- pieces ---------------- */
function ScrollBar() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setP(h > 0 ? window.scrollY / h : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return <div className="fixed left-0 top-0 z-50 h-[3px] w-full origin-left bg-accent" style={{ transform: `scaleX(${p})` }} />;
}

function Hero() {
  const ref = useRef(null);
  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  return (
    <section
      ref={ref}
      onMouseMove={onMove}
      className="hero-gradient relative flex min-h-[calc(100dvh-4rem)] items-center overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -right-24 -top-24" style={{ transform: "translate(calc(var(--mx,0) * -70px), calc(var(--my,0) * -70px))" }}>
          <div className="float h-[28rem] w-[28rem] rounded-full bg-accent/30 blur-3xl" />
        </div>
        <div className="absolute -bottom-32 -left-24" style={{ transform: "translate(calc(var(--mx,0) * 60px), calc(var(--my,0) * 60px))" }}>
          <div className="float-slow h-[24rem] w-[24rem] rounded-full bg-[#ef4444]/20 blur-3xl" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 py-16">
        <p className="fade-up text-sm font-medium text-accent">Your Wallet. Your AI. Your Control.</p>
        <h1 className="mt-5 text-[clamp(3.4rem,11vw,9rem)] font-extrabold leading-[0.88] tracking-tighter">
          <Words text="Meet the wallet you can talk to." delay={120} />
        </h1>
        <p className="fade-up mt-8 max-w-xl text-lg text-ink/80" style={{ animationDelay: "900ms" }}>
          The self-custodial wallet with an AI that explains every balance, fee and permission before you approve.
        </p>
        <p className="fade-up mt-6 font-mono text-base text-muted md:text-lg" style={{ animationDelay: "1100ms" }}>
          <span className="text-accent">&gt; </span>
          <Typed lines={typed} />
        </p>
        <div className="fade-up mt-10 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "1300ms" }}>
          <Link to="/app" className={cn(pill, "bg-ink text-bg")}>Open Dashboard</Link>
          <Link to="/onboarding" className={cn(pill, "border-2 border-ink text-ink hover:bg-ink hover:text-bg")}>Create wallet</Link>
        </div>
        <p className="mt-4 text-xs text-muted">Testnet only. The Chrome Web Store version is not published yet.</p>
      </div>
    </section>
  );
}

function Marquee({ items, reverse, outlined }) {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden whitespace-nowrap py-3">
      <div className={cn("inline-flex", reverse ? "marquee-rev" : "marquee")}>
        {row.map((t, i) => (
          <span key={i} className="px-6 text-5xl font-extrabold tracking-tighter md:text-8xl" style={outlined ? outline : undefined}>
            {t}
            <span className="px-6 text-accent" style={{ WebkitTextStroke: 0 }}>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Stat({ to, label }) {
  const [ref, v] = useCountUp(to);
  return (
    <div ref={ref} className="text-center">
      <p className="text-8xl font-extrabold tracking-tighter md:text-9xl">{v}</p>
      <p className="mx-auto mt-2 max-w-[14rem] text-sm text-muted">{label}</p>
    </div>
  );
}

function FeatureRow({ n, title, text, i }) {
  return (
    <Reveal v={i % 2 === 0 ? "left" : "right"} className="relative grid items-baseline gap-3 py-12 md:grid-cols-12 md:gap-8">
      <div className="line-grow absolute left-0 top-0 h-px w-full bg-ink/25" />
      <p className="text-6xl font-extrabold md:col-span-2 md:text-8xl" style={outline}>{n}</p>
      <h3 className="text-3xl font-extrabold leading-tight tracking-tight md:col-span-5 md:text-5xl">{title}</h3>
      <p className="max-w-md text-muted md:col-span-5">{text}</p>
    </Reveal>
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
          <h2 className="text-center text-4xl font-extrabold tracking-tight md:text-5xl">How it works.</h2>
          <p className="mt-1 text-sm text-muted">Keep scrolling. The circle turns through each step.</p>

          <div className="relative mt-4 aspect-square" style={{ width: "min(560px, calc(100dvh - 13rem), 90vw)" }}>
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
        <h2 className="text-center text-4xl font-extrabold tracking-tight">How it works.</h2>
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

function ScrollWords({ text }) {
  const ref = useRef(null);
  const p = useStickyProgress(ref);
  const words = text.split(" ");
  const lit = Math.floor(p * words.length * 1.15);
  return (
    <div ref={ref} style={{ height: "230vh" }}>
      <div className="sticky top-16 flex h-[calc(100dvh-4rem)] items-center">
        <div className="mx-auto max-w-5xl px-4">
          <p className="mb-6 text-sm font-medium text-accent">Built on Gno.land</p>
          <p className="text-3xl font-extrabold leading-[1.15] tracking-tight md:text-6xl">
            {words.map((w, i) => (
              <span key={i} className={cn("transition-colors duration-300", i < lit ? "text-ink" : "text-ink/15")}>{w} </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  );
}

function Faq({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-line">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-6 text-left text-lg font-semibold transition-colors hover:text-accent"
      >
        {q}
        <ChevronDown size={20} className={cn("shrink-0 text-muted transition-transform duration-300", open && "rotate-180")} />
      </button>
      <div className={cn("grid transition-[grid-template-rows] duration-300", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <p className="max-w-2xl pb-6 text-sm leading-relaxed text-muted">{a}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- page ---------------- */
export default function LandingPage() {
  return (
    <div className="overflow-x-clip">
      <ScrollBar />
      <Hero />

      <section className="border-y border-line py-6">
        <Marquee items={marquee} />
        <Marquee items={marquee} reverse outlined />
      </section>

      <section className="mx-auto grid max-w-6xl gap-14 px-4 py-24 sm:grid-cols-3">
        <Reveal v="zoom"><Stat to={24} label="word recovery phrase, shown once and never stored in the clear" /></Reveal>
        <Reveal v="zoom" delay={120}><Stat to={0} label="keys ever sent to the AI or to our servers" /></Reveal>
        <Reveal v="zoom" delay={240}><Stat to={4} label="steps from installing to understanding your wallet" /></Reveal>
      </section>

      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <Reveal v="blur"><h2 className="text-4xl font-extrabold tracking-tighter md:text-7xl">Built around understanding.</h2></Reveal>
        <div className="mt-12">
          {features.map(([t, d], i) => (
            <FeatureRow key={t} n={`0${i + 1}`} title={t} text={d} i={i} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal v="blur"><h2 className="text-4xl font-extrabold tracking-tighter md:text-7xl">What you can do.</h2></Reveal>
        <div className="mt-14 grid gap-x-14 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {abilities.map(([Icon, t, d], i) => (
            <Reveal key={t} delay={(i % 3) * 120}>
              <Icon size={26} className="text-accent" />
              <h3 className="mt-4 text-xl font-bold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="how" className="dots-bg scroll-mt-16 border-y border-line py-10 md:py-0">
        <ScrollCircle />
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal v="blur"><h2 className="text-4xl font-extrabold tracking-tighter md:text-7xl">Ask it anything.</h2></Reveal>
          <Reveal delay={120}><p className="mt-4 max-w-md text-muted">Skip the menus. Ask in plain language and the wallet takes you to the right screen.</p></Reveal>
        </div>
        <PromptRows />
      </section>

      <ScrollWords text={gnoText} />

      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal v="blur"><h2 className="text-4xl font-extrabold tracking-tighter md:text-7xl">What works today.</h2></Reveal>
        <p className="mt-3 text-sm text-muted">An honest list. This is a prototype.</p>
        <ul className="mt-10 grid gap-x-14 gap-y-5 sm:grid-cols-2">
          {status.map(([done, text], i) => (
            <Reveal as="li" key={text} v="left" delay={i * 80} className="flex items-start gap-3 text-base">
              {done ? <CircleCheck size={20} className="mt-0.5 shrink-0 text-success" /> : <CircleDashed size={20} className="mt-0.5 shrink-0 text-muted" />}
              <span className={done ? "" : "text-muted"}>{text}</span>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl space-y-6 px-4 py-24">
        <Reveal v="blur"><p className="text-4xl font-extrabold leading-none tracking-tighter md:text-8xl">The AI <span className="text-accent">never signs.</span></p></Reveal>
        <Reveal v="blur" delay={100}><p className="text-4xl font-extrabold leading-none tracking-tighter md:text-8xl">Your keys <span className="text-accent">stay with you.</span></p></Reveal>
        <Reveal v="blur" delay={200}><p className="text-4xl font-extrabold leading-none tracking-tighter md:text-8xl">You <span className="text-accent">approve</span> everything.</p></Reveal>
        <Reveal v="blur" delay={300}><p className="max-w-xl pt-4 text-muted">Risk labels are observations, never guarantees.</p></Reveal>
      </section>

      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-20">
        <Reveal v="blur"><h2 className="text-4xl font-extrabold tracking-tighter md:text-6xl">Questions.</h2></Reveal>
        <div className="mt-8 border-t border-line">
          {faqs.map(([q, a]) => <Faq key={q} q={q} a={a} />)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-10 pt-20 text-center">
        <Reveal v="zoom">
          <h2 className="text-5xl font-extrabold leading-[0.95] tracking-tighter md:text-8xl">Ready to talk to your wallet?</h2>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/onboarding" className={cn(pill, "bg-ink text-bg")}>Create wallet</Link>
            <Link to="/app" className={cn(pill, "border-2 border-ink text-ink hover:bg-ink hover:text-bg")}>Open Dashboard</Link>
          </div>
        </Reveal>
        <Reveal v="up" delay={150}>
          <p className="mt-20 select-none text-[18vw] font-extrabold leading-none tracking-tighter text-ink/10">Zetora Wallet</p>
        </Reveal>
      </section>
    </div>
  );
}