import { useState } from "react";
import { Sparkles, Copy, Check, RotateCw } from "lucide-react";
import ActionChip from "./ActionChip";
import TxLink from "@/components/ui/TxLink";
import Markdown from "./Markdown";
import { cn } from "@/lib/cn";

export default function ChatMessage({ message, onRetry }) {
  const [copied, setCopied] = useState(false);

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] wrap-anywhere rounded-2xl rounded-br-md bg-accent px-3.5 py-2.5 text-sm font-medium text-black">
          {message.text}
        </div>
      </div>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="flex gap-2.5">
      <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
        <Sparkles size={14} />
      </div>
      <div className="min-w-0 max-w-[92%]">
        <div
          className={cn(
            "rounded-2xl rounded-tl-md border bg-card px-3.5 py-2.5 text-sm leading-relaxed",
            message.error ? "border-danger/40" : "border-line"
          )}
        >
          <Markdown text={message.text} />

          {message.card?.rows?.length > 0 && (
            <div className="mt-3 rounded-xl border border-line bg-surface p-3">
              {message.card.title && (
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{message.card.title}</p>
              )}
              <dl className="space-y-1.5 text-xs">
                {message.card.rows.map((r, i) => (
                  <div key={`${r.label}-${i}`} className="flex justify-between gap-3">
                    <dt className="shrink-0 text-muted">{r.label}</dt>
                    <dd className="wrap-anywhere text-right font-mono">{r.value}</dd>
                  </div>
                ))}
              </dl>
              <TxLink hash={message.card.hash} chainId={message.card.chainId} className="mt-2 min-h-11" />
            </div>
          )}

          {message.actions?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {message.actions.map((a, i) => <ActionChip key={i} action={a} />)}
            </div>
          )}
        </div>

        <div className="mt-1 flex items-center gap-3 px-1 text-xs text-muted">
          {!message.error && (
            <button onClick={copy} className="flex items-center gap-1 hover:text-ink">
              {copied ? <Check size={11} className="text-success" /> : <Copy size={11} />}
              {copied ? "Copied" : "Copy"}
            </button>
          )}
          {message.error && message.retryText && (
            <button onClick={() => onRetry(message.retryText)} className="flex items-center gap-1 text-danger hover:underline">
              <RotateCw size={11} /> Try again
            </button>
          )}
          {message.demo && <span className="rounded bg-elevated px-1.5 py-0.5">Demo reply</span>}
        </div>
      </div>
    </div>
  );
}