import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

// Fades content in the first time it enters the viewport.
export default function Reveal({ as: Tag = "div", delay = 0, className, children }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { threshold: 0.12 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} style={{ "--d": `${delay}ms` }} className={cn("reveal", shown && "in", className)}>
      {children}
    </Tag>
  );
}
