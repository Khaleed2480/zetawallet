import { features } from "./content";
import { useStageProgress } from "./useStageProgress";

// Scrolling down slides the features sideways across the screen.
export default function FeatureTrack({ title }) {
  const { stage, progress } = useStageProgress();

  return (
    <div ref={stage} className="pinned-stage" style={{ height: `calc(${features.length - 1} * 60vh + 100dvh - 4rem)` }}>
      <div className="sticky top-16 flex h-[calc(100dvh-4rem)] flex-col justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-6xl px-4">
          {title}
          <div className="mt-6 h-px bg-ink/15">
            <div className="h-px origin-left bg-accent" style={{ transform: `scaleX(${progress})` }} />
          </div>
        </div>
        <div
          className="mt-14 flex w-max gap-24 will-change-transform"
          style={{
            paddingInline: "max(1rem, calc((100vw - 72rem) / 2 + 1rem))",
            transform: `translateX(calc(${-progress} * (100% - 100vw)))`,
          }}
        >
          {features.map(([, name, text], i) => (
            <div key={name} className="w-[min(70vw,560px)] shrink-0">
              <p className="outline-number text-9xl font-extrabold leading-none" aria-hidden="true">{i + 1}</p>
              <h3 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight">{name}</h3>
              <p className="mt-3 max-w-md text-lg text-muted">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
