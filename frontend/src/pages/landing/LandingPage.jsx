import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import AppMockup from "./AppMockup";
import Faq from "./Faq";
import FeatureTrack from "./FeatureTrack";
import GetExtension from "./GetExtension";
import Reveal from "./Reveal";
import StepWheel from "./StepWheel";
import { features, steps } from "./content";
import "./landing.css";

const pill = "inline-flex h-14 items-center justify-center rounded-full px-8 text-base font-semibold transition-all hover:opacity-85";
const heading = "text-4xl font-extrabold tracking-tighter md:text-5xl";

export default function LandingPage() {
  return (
    <div className="overflow-x-clip">
      <section className="hero-gradient border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 py-14 md:py-24 lg:grid-cols-2">
          <div>
            <h1 className="fade-up text-[clamp(3rem,7vw,5.5rem)] font-extrabold leading-none tracking-tighter">
              Meet the wallet you can talk to.
            </h1>
            <p className="fade-up mt-6 max-w-md text-lg text-ink/80" style={{ animationDelay: "80ms" }}>
              A Gno.land wallet that tries every transaction first and warns you before you lose money.
            </p>
            <div className="fade-up mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "160ms" }}>
              <Link to="/onboarding" className={cn(pill, "bg-ink text-bg")}>Create wallet</Link>
              <Link to="/app" className={cn(pill, "border-2 border-ink text-ink hover:bg-ink hover:text-bg")}>Open Dashboard</Link>
            </div>
            <p className="fade-up mt-4 text-sm text-muted" style={{ animationDelay: "240ms" }}>
              Works on testnet and mainnet. New and not audited, so start small.
            </p>
          </div>
          <div className="fade-up" style={{ animationDelay: "160ms" }}>
            <AppMockup />
          </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-16">
        <FeatureTrack title={<h2 className={heading}>Less guessing. More control.</h2>} />
        <div className="pinned-fallback px-4 py-16">
          <h2 className={heading}>Less guessing. More control.</h2>
          <div className="mt-10 space-y-10">
            {features.map(([Icon, title, text]) => (
              <Reveal key={title}>
                <Icon size={26} className="text-accent" />
                <h3 className="mt-4 text-xl font-bold">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="scroll-mt-16 border-t border-line bg-bg pt-16 md:pt-24">
        <h2 className={cn(heading, "px-4 md:text-center")}>How it works.</h2>
        <StepWheel />
        <ol className="pinned-fallback space-y-8 px-4 pb-16 pt-10">
          {steps.map(([title, text], i) => (
            <Reveal as="li" key={title} className="flex gap-4">
              <span className="wheel-n shrink-0" aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-1 leading-relaxed text-muted">{text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      <GetExtension heading={heading} pill={pill} />

      <section id="faq" className="mx-auto grid max-w-6xl scroll-mt-16 gap-8 px-4 py-16 md:py-24 lg:grid-cols-[1fr_2fr]">
        <h2 className={heading}>Questions.</h2>
        <Faq />
      </section>

      <section className="border-t border-line px-4 py-16 text-center md:py-24">
        <h2 className={heading}>Ready to try it?</h2>
        <Link to="/onboarding" className={cn(pill, "mt-8 bg-ink text-bg")}>Create wallet</Link>
      </section>
    </div>
  );
}
