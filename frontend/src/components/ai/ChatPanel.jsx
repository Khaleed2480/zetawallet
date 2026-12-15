import { useEffect, useRef, useState } from "react";
import { Sparkles, History, SquarePen, ArrowLeft, MessageSquare } from "lucide-react";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import SuggestedPrompts from "./SuggestedPrompts";
import { suggestedPrompts } from "./prompts";
import { useChat } from "@/hooks/useChat";
import { shortAddress } from "@/lib/format";
import { cn } from "@/lib/cn";

function TypingIndicator() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-7 w-7 place-items-center rounded-full bg-accent/10 text-accent">
        <Sparkles size={14} />
      </div>
      <div className="flex gap-1 rounded-2xl border border-line bg-card px-3.5 py-3" aria-label="AI is typing">
        {[0, 150, 300].map((d) => (
          <span
            key={d}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted"
            style={{ animationDelay: `${d}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function ChatPanel({ className }) {
  const { conversations, active, setActiveId, newChat, send, loading, address } = useChat();
  const [showHistory, setShowHistory] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [active.messages.length, loading, showHistory]);

  const last = active.messages[active.messages.length - 1];
  const followUps = last?.role === "ai" ? last.followUps : [];

  return (
    <div className={cn("flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-line bg-bg", className)}>
      <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles size={15} className="text-accent" /> Zetora Wallet AI
          </p>
          <p className="truncate font-mono text-[11px] text-muted">
            {address ? `Context: ${shortAddress(address)}` : "No wallet connected"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowHistory((s) => !s)}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs text-muted hover:text-ink"
          >
            {showHistory ? <ArrowLeft size={13} /> : <History size={13} />}
            {showHistory ? "Back" : "History"}
          </button>
          <button
            onClick={() => {
              newChat();
              setShowHistory(false);
            }}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs text-muted hover:text-ink"
          >
            <SquarePen size={13} /> New chat
          </button>
        </div>
      </div>

      {showHistory ? (
        <div className="flex-1 space-y-1 overflow-y-auto p-3">
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setActiveId(c.id);
                setShowHistory(false);
              }}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-card",
                c.id === active.id && "bg-card"
              )}
            >
              <MessageSquare size={15} className="shrink-0 text-muted" />
              <span className="min-w-0 flex-1 truncate">{c.title}</span>
              <span className="text-[11px] text-muted">{c.messages.length}</span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {active.messages.length === 0 ? (
              <div className="py-4">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-accent/10 text-accent">
                  <Sparkles size={20} />
                </div>
                <h2 className="mt-4 text-lg font-semibold">Meet the wallet you can talk to.</h2>
                <p className="mt-1 text-sm text-muted">
                  Ask about your balance, fees or permissions. I explain and guide. You approve every payment, unless you turn on AI Spending.
                </p>
                <div className="mt-5">
                  <SuggestedPrompts prompts={suggestedPrompts} onPick={(text) => send(text)} disabled={loading} />
                </div>
              </div>
            ) : (
              active.messages.map((m) => <ChatMessage key={m.id} message={m} onRetry={(text) => send(text)} />)
            )}

            {loading && <TypingIndicator />}

            {!loading && followUps?.length > 0 && (
              <div className="pl-9">
                <SuggestedPrompts prompts={followUps} onPick={(text) => send(text)} />
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <ChatInput onSend={(text) => send(text, { typed: true })} disabled={loading} />
        </>
      )}
    </div>
  );
}