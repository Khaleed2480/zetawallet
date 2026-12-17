import { useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import TokenLogo from "./TokenLogo";
import { cn } from "@/lib/cn";

const SEARCH_FROM = 8; // a short list needs no search box

// A button that opens a list of tokens. Each token needs a key, symbol and name. balance and note are optional text.
export default function TokenPicker({ tokens, value, onChange, label, className }) {
  const dialog = useRef(null);
  const [query, setQuery] = useState("");
  const chosen = tokens.find((t) => t.key === value);
  const q = query.trim().toLowerCase();
  const list = tokens.filter((t) => !q || [t.symbol, t.name, t.key].some((text) => text.toLowerCase().includes(q)));

  const close = () => dialog.current.close();
  const pick = (key) => {
    close();
    onChange(key);
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${label}: ${chosen?.symbol ?? "none chosen"}`}
        onClick={() => dialog.current.showModal()}
        className={cn("flex h-12 items-center gap-2 rounded-xl border border-line bg-surface pl-2 pr-3 text-sm font-semibold text-ink transition-colors hover:border-accent", className)}
      >
        {chosen && <TokenLogo token={chosen} size={28} />}
        <span className="min-w-0 flex-1 truncate text-left">{chosen?.symbol ?? "Choose"}</span>
        <ChevronDown size={16} className="shrink-0 text-muted" />
      </button>

      <dialog
        ref={dialog}
        aria-label={label}
        onClose={() => setQuery("")}
        onClick={(e) => e.target === dialog.current && close()}
        className="sheet m-0 mt-auto max-h-[80dvh] w-full max-w-none overflow-hidden rounded-t-2xl border border-line bg-card p-0 text-ink backdrop:bg-black/60 sm:m-auto sm:max-w-sm sm:rounded-2xl"
      >
        <div className="flex max-h-[80dvh] flex-col">
          <div className="flex items-center justify-between py-2 pl-5 pr-2">
            <h2 className="text-base font-semibold">{label}</h2>
            <button type="button" onClick={close} aria-label="Close" className="grid h-11 w-11 place-items-center rounded-xl text-muted hover:text-ink"><X size={18} /></button>
          </div>
          {tokens.length >= SEARCH_FROM && (
            <label className="mx-4 mb-2 flex items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:border-accent">
              <Search size={15} className="shrink-0 text-muted" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or symbol" aria-label="Search tokens" className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted" />
            </label>
          )}
          <ul className="min-h-0 overflow-y-auto px-2 pb-3">
            {list.map((t) => (
              <li key={t.key}>
                <button
                  type="button"
                  aria-pressed={t.key === value}
                  onClick={() => pick(t.key)}
                  className={cn("flex min-h-14 w-full items-center gap-3 rounded-xl px-3 text-left", t.key === value ? "bg-accent/10" : "hover:bg-elevated")}
                >
                  <TokenLogo token={t} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{t.symbol}</span>
                    <span className="block truncate text-xs text-muted">{t.name}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    {t.balance && <span className="block font-mono text-sm">{t.balance}</span>}
                    {t.note && <span className="block text-xs text-muted">{t.note}</span>}
                  </span>
                  <Check size={16} className={cn("shrink-0 text-accent", t.key !== value && "invisible")} />
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="p-6 text-center text-sm text-muted">No token matches.</li>}
          </ul>
        </div>
      </dialog>
    </>
  );
}
