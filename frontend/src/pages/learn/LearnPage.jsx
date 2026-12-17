import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, BookOpen, Sparkles } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { learnTopics } from "@/lib/learnTopics";
import { cn } from "@/lib/cn";

const levels = ["All", "Foundational", "Intermediate", "Security"];

export default function LearnPage() {
  const navigate = useNavigate();
  const [level, setLevel] = useState("All");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return learnTopics.filter(
      (t) =>
        (level === "All" || t.level === level) &&
        (!q || t.title.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q))
    );
  }, [level, query]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4">
      <p className="text-sm text-muted">Short guides in plain words.</p>

      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:border-accent">
          <Search size={15} className="shrink-0 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics"
            className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
          />
        </div>
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1 text-xs">
          {levels.map((l) => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={cn(
                "h-8 shrink-0 rounded-lg px-3 font-medium transition-colors",
                level === l ? "bg-accent text-black" : "text-muted hover:text-ink"
              )}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted">No topics match your search.</Card>
      ) : (
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t) => (
            <Card key={t.id} className="flex flex-col p-5">
              <p className="flex items-center gap-1.5 text-xs text-muted">
                <BookOpen size={12} className="text-accent" /> {t.level} · {t.read} read
              </p>
              <h3 className="mt-2 text-base font-semibold">{t.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t.summary}</p>
              <details className="mt-2 flex-1">
                <summary className="flex min-h-9 cursor-pointer items-center text-xs font-medium text-accent">What to remember</summary>
                <ul className="mt-1 list-disc space-y-1.5 pl-4 text-sm text-muted">
                  {t.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </details>
              <Button
                variant="secondary"
                size="sm"
                className="mt-4 w-full"
                onClick={() => navigate("/app/assistant", { state: { prompt: `Explain ${t.title} in simple terms` } })}
              >
                <Sparkles size={13} /> Ask AI about this
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
