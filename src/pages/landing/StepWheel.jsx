import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { steps } from "./content";
import { useStageProgress } from "./useStageProgress";

const R = 41;
const n = steps.length;

const nodePosition = (i) => {
  const angle = (-90 + (360 / n) * i) * (Math.PI / 180);
  return { left: `${50 + R * Math.cos(angle)}%`, top: `${50 + R * Math.sin(angle)}%` };
};

// Steps sit on a ring. Scrolling sweeps the arc, turns the rings and changes the centre text.
export default function StepWheel() {
  const { stage, progress, scrollToProgress } = useStageProgress();
  const wheel = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.2 }
    );
    io.observe(wheel.current);
    return () => io.disconnect();
  }, []);

  const active = Math.min(n - 1, Math.floor(progress * n));
  const arc = Math.max(progress * 100, (active / n) * 100 + 2);
  const spin = progress * 180;
  const [title, text] = steps[active];

  return (
    <div ref={stage} className="pinned-stage" style={{ height: `calc(${n} * 60vh + 100dvh - 4rem)` }}>
      <div className="sticky top-16 grid h-[calc(100dvh-4rem)] place-items-center">
        <div ref={wheel} className={cn("wheel", seen && "in")}>
          <svg viewBox="0 0 100 100" className="wheel-svg" aria-hidden="true">
            <mask id="wheel-arc" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
              <circle cx="50" cy="50" r={R} pathLength="100" className="wheel-mask" style={{ strokeDasharray: `${arc} 100` }} />
            </mask>
            <circle cx="50" cy="50" r={R - 6} className="wheel-fill" />
            <circle cx="50" cy="50" r={R} className="wheel-ring wheel-track" style={{ transform: `rotate(${spin}deg)` }} />
            <circle cx="50" cy="50" r={R - 6} className="wheel-ring wheel-inner" style={{ transform: `rotate(${-spin * 1.4}deg)` }} />
            <g mask="url(#wheel-arc)">
              <circle cx="50" cy="50" r={R} className="wheel-ring wheel-arc" style={{ transform: `rotate(${spin}deg)` }} />
            </g>
          </svg>

          {steps.map(([label], i) => (
            <button
              key={label}
              type="button"
              onClick={() => scrollToProgress((i + 0.5) / n)}
              aria-current={i === active ? "step" : undefined}
              className={cn("wheel-node", i === active && "active", i < active && "done")}
              style={{ ...nodePosition(i), animationDelay: `${0.3 + i * 0.1}s` }}
            >
              <span className="wheel-n">{i + 1}</span>
              {label}
            </button>
          ))}

          <div key={active} className="wheel-center">
            <p className="text-sm font-semibold text-muted tabular-nums">Step {active + 1} of {n}</p>
            <h3 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight lg:text-3xl">{title}</h3>
            <p className="mt-3 leading-relaxed text-muted">{text}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
