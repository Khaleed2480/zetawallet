import { useState } from "react";
import { ArrowUp, ShieldCheck } from "lucide-react";

export default function ChatInput({ onSend, disabled }) {
  const [value, setValue] = useState("");

  const submit = () => {
    if (!value.trim() || disabled) return;
    onSend(value);
    setValue("");
  };

  return (
    <div className="border-t border-line p-3">
      <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-1.5 focus-within:border-accent">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Ask about balances, gas, permissions or DeFi…"
          className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
        />
        <button
          onClick={submit}
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-black transition-colors hover:bg-accent-2 disabled:opacity-40"
        >
          <ArrowUp size={16} />
        </button>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
        <ShieldCheck size={11} /> The AI never signs transactions. You approve in your wallet.
      </p>
    </div>
  );
}