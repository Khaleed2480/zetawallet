import { useState } from "react";
import { ArrowDownUp, FlaskConical, ShieldCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useTokens } from "@/hooks/useWalletData";
import { swapTokens, SAMPLE_FEE_USD, SAMPLE_PROVIDER_FEE } from "@/data/mock/swapSample";
import { usd, num } from "@/lib/format";
import { cn } from "@/lib/cn";

const field = "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent";
const slippages = [0.1, 0.5, 1];

export default function SwapPage() {
  const tokens = useTokens();
  const [from, setFrom] = useState("ETH");
  const [to, setTo] = useState("USDC");
  const [amount, setAmount] = useState("");
  const [slip, setSlip] = useState(0.5);
  const [review, setReview] = useState(false);

  const price = (s) => swapTokens.find((t) => t.symbol === s).price;
  const held = tokens.data?.find((t) => t.symbol === from)?.balance ?? 0;
  const amt = parseFloat(amount);
  const valid = amt > 0 && from !== to && amt <= held;

  const out = valid ? ((amt * price(from)) / price(to)) * (1 - SAMPLE_PROVIDER_FEE) : 0;
  const minOut = out * (1 - slip / 100);
  const rate = price(from) / price(to);

  const error =
    from === to ? "Choose two different tokens." : amount && !(amt > 0) ? "Enter an amount greater than 0." : amt > held ? "Amount is more than your balance." : "";

  const flip = () => { setFrom(to); setTo(from); setAmount(""); };

  return (
    <div className="mx-auto w-full max-w-xl space-y-4">
      <div className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-warning">
        <FlaskConical size={14} className="mt-0.5 shrink-0" />
        <p>Preview only. No swap provider is connected, so prices are sample values and nothing can be executed.</p>
      </div>

      {review ? (
        <Card className="p-5">
          <h2 className="text-base font-semibold">Review swap</h2>
          <dl className="mt-4 space-y-3 text-sm">
            {[
              ["You pay", `${num(amt)} ${from}`],
              ["You receive (estimate)", `${num(out)} ${to}`],
              ["Minimum received", `${num(minOut)} ${to}`],
              ["Rate", `1 ${from} ≈ ${num(rate)} ${to}`],
              ["Slippage tolerance", `${slip}%`],
              ["Network fee (sample)", usd(SAMPLE_FEE_USD)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-muted">{k}</dt>
                <dd className="min-w-0 break-all text-right font-mono text-xs">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-muted">
            Slippage is how far the price can move before the swap is cancelled. A lower value protects you better but
            can make the swap fail more often.
          </p>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <Button variant="secondary" onClick={() => setReview(false)}>Edit</Button>
            <Button disabled>Confirm in wallet (not connected)</Button>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
            <ShieldCheck size={11} /> When connected, your wallet shows the final approval. You sign there, not here.
          </p>
        </Card>
      ) : (
        <Card className="space-y-4 p-5">
          <h2 className="text-base font-semibold">Swap</h2>

          <label className="block text-xs text-muted">
            From
            <select value={from} onChange={(e) => setFrom(e.target.value)} className={cn(field, "mt-1")}>
              {swapTokens.map((t) => <option key={t.symbol} value={t.symbol}>{t.symbol}</option>)}
            </select>
          </label>

          <label className="block text-xs text-muted">
            <span className="flex justify-between">
              Amount
              <button type="button" onClick={() => setAmount(String(held))} className="text-accent hover:underline">
                Max {num(held)}
              </button>
            </span>
            <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="0.0" className={cn(field, "mt-1")} />
            {error && <span className="mt-1 block text-danger">{error}</span>}
          </label>

          <div className="flex justify-center">
            <button onClick={flip} aria-label="Swap direction" className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-muted hover:text-accent">
              <ArrowDownUp size={16} />
            </button>
          </div>

          <label className="block text-xs text-muted">
            To
            <select value={to} onChange={(e) => setTo(e.target.value)} className={cn(field, "mt-1")}>
              {swapTokens.map((t) => <option key={t.symbol} value={t.symbol}>{t.symbol}</option>)}
            </select>
          </label>

          <div className="space-y-2 rounded-xl bg-surface p-3 text-xs">
            <div className="flex justify-between"><span className="text-muted">Estimated output</span><span className="font-mono">{valid ? `${num(out)} ${to}` : "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted">Rate</span><span className="font-mono">{from !== to ? `1 ${from} ≈ ${num(rate)} ${to}` : "—"}</span></div>
            <div className="flex justify-between"><span className="text-muted">Network fee (sample)</span><span className="font-mono">{usd(SAMPLE_FEE_USD)}</span></div>
          </div>

          <div>
            <p className="mb-1.5 text-xs text-muted">Slippage tolerance</p>
            <div className="flex gap-1 rounded-xl border border-line bg-surface p-1 text-xs">
              {slippages.map((s) => (
                <button
                  key={s}
                  onClick={() => setSlip(s)}
                  className={cn("h-8 flex-1 rounded-lg font-medium", slip === s ? "bg-accent text-black" : "text-muted hover:text-ink")}
                >
                  {s}%
                </button>
              ))}
            </div>
          </div>

          <Button onClick={() => setReview(true)} disabled={!valid} className="w-full" size="lg">Review swap</Button>
        </Card>
      )}
    </div>
  );
}