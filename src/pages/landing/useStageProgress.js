import { useCallback, useEffect, useRef, useState } from "react";

const HEADER = 64;
const travel = (el) => el.offsetHeight - (window.innerHeight - HEADER);

// Progress from 0 to 1 while a tall stage scrolls past its pinned content.
export function useStageProgress() {
  const stage = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = stage.current;
        if (!el) return;
        const total = travel(el);
        const passed = HEADER - el.getBoundingClientRect().top;
        setProgress(total > 0 ? Math.min(1, Math.max(0, passed / total)) : 0);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(raf);
    };
  }, []);

  const scrollToProgress = useCallback((p) => {
    const el = stage.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - HEADER;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: top + p * travel(el), behavior: reduced ? "auto" : "smooth" });
  }, []);

  return { stage, progress, scrollToProgress };
}
