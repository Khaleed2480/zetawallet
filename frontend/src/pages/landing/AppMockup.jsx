import { ArrowDownLeft, ArrowUpRight, Sparkles } from "lucide-react";

const actions = [[ArrowUpRight, "Send"], [ArrowDownLeft, "Receive"], [Sparkles, "Ask AI"]];

export default function AppMockup() {
  return (
    <div className="mx-auto w-full max-w-md px-3">
      <div className="relative">
        <div className="absolute -inset-3 rotate-[4deg] rounded-[2.5rem] bg-gradient-to-br from-[#fb923c] via-[#f97316] to-[#ef4444]" />
        <div className="lift relative rounded-[2rem] bg-night p-5 text-night-ink shadow-2xl">
          <p className="text-sm text-night-muted">Onyx testnet</p>
          <p className="mt-1 text-5xl font-extrabold tracking-tight tabular-nums">100 GNOT</p>

          <div className="mt-6 grid grid-cols-3 gap-2 text-xs">
            {actions.map(([Icon, label]) => (
              <div key={label} className="flex flex-col items-center gap-1.5 rounded-2xl bg-night-2 py-3">
                <Icon size={16} className={label === "Ask AI" ? "text-[#f97316]" : ""} />
                {label}
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-2 text-sm">
            <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-[#f97316] px-3.5 py-2 font-medium text-black">
              Is this game safe to pay?
            </p>
            <p className="max-w-[92%] rounded-2xl rounded-tl-md bg-night-2 px-3.5 py-2.5 leading-relaxed">
              You would pay 20 GNOT and get nothing back. Three people warned about it.
            </p>
          </div>
        </div>
      </div>
      <p className="mt-10 text-center text-xs text-muted">Example screen</p>
    </div>
  );
}
