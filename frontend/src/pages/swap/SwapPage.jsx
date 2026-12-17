import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowDownUp, Loader2 } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { RowSkeletons } from "@/components/ui/Skeleton";
import TokenPicker from "@/components/wallet/TokenPicker";
import TransactionReview from "@/components/wallet/TransactionReview";
import { useAsync } from "@/hooks/useAsync";
import { useTokens } from "@/hooks/useWalletData";
import { useWallet } from "@/hooks/useWallet";
import { getPrices, GNOT, listTokens } from "@/services/gno/tokens";
import { NATIVE, quoteSwap, swapMessages, WUGNOT_KEY } from "@/services/gno/gnoswap";
import { fromUnits, toUnits } from "@/services/gno/units";
import { num, price, usd } from "@/lib/format";
import { cn } from "@/lib/cn";

const field = "h-12 min-w-0 rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent";
const slippages = [["0.5%", 50n], ["1%", 100n], ["3%", 300n]];
// Left in the wallet by Max. A first swap locks a deposit of about 1.9 GNOT and costs a fee.
const KEEP = 2_500_000n;
const tidy = (text) => (text.includes(".") ? text.slice(0, text.indexOf(".") + 7) : text);

const bySymbol = (tokens, symbol) => tokens.find((t) => t.key === symbol || t.symbol.toUpperCase() === String(symbol ?? "").toUpperCase())?.key;

function SwapForm({ tokens, initial }) {
  const { address, network } = useWallet();
  const holdings = useTokens();
  const prices = useAsync(() => (network.isMainnet ? getPrices(network) : Promise.resolve({})), [network]);
  const [from, setFrom] = useState(bySymbol(tokens, initial?.from) ?? NATIVE);
  const [to, setTo] = useState(bySymbol(tokens, initial?.to) ?? tokens.find((t) => t.symbol === "GNS")?.key ?? tokens[1].key);
  const [amount, setAmount] = useState(initial?.amount ?? "");
  const [slippage, setSlippage] = useState(100n);
  const [quote, setQuote] = useState({ phase: "idle" });
  const [messages, setMessages] = useState(null);

  const tokenOf = (key) => tokens.find((t) => t.key === key);
  const units = toUnits(amount, tokenOf(from).decimals);
  const same = from === to || [from, to].every((k) => k === NATIVE || k === WUGNOT_KEY);

  useEffect(() => {
    if (!units || same) {
      setQuote({ phase: "idle" });
      return;
    }
    let current = true;
    setQuote({ phase: "loading" });
    const timer = setTimeout(() => {
      quoteSwap(network, from, to, units)
        .then((best) => current && setQuote({ phase: "ready", ...best }))
        .catch((error) => current && setQuote({ phase: error.message === "NO_ROUTE" ? "none" : "error" }));
    }, 400);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [network, from, to, units, same]);

  const held = holdings.data?.find((t) => t.key === from)?.units ?? 0n;
  const tooMuch = !!holdings.data && units > held;
  const minimum = quote.phase === "ready" ? (quote.received * (10_000n - slippage)) / 10_000n : 0n;
  const invalid = amount && !units;
  const spendable = from === NATIVE ? held - KEEP : held;
  const worth = (key, value) => {
    const rate = prices.data?.[key]?.usd;
    return rate && value ? `About ${usd(Number(fromUnits(value, tokenOf(key).decimals)) * rate)}` : "";
  };

  if (messages) {
    return (
      <TransactionReview
        title={`Swap ${amount} ${tokenOf(from).symbol} to ${tokenOf(to).symbol}`}
        messages={messages}
        onCancel={() => setMessages(null)}
        onDone={({ status }) => {
          setMessages(null);
          holdings.reload();
          if (status === "confirmed") setAmount("");
        }}
      />
    );
  }

  const review = () =>
    setMessages(swapMessages({ address, from, to, amount: units, route: quote.route, minimum, deadline: Math.floor(Date.now() / 1000) + 900 }));

  // Choosing the token already on the other side swaps the two sides.
  const pickFrom = (key) => { if (key === to) setTo(from); if (key !== from) setAmount(""); setFrom(key); };
  const pickTo = (key) => { if (key === from) { setFrom(to); setAmount(""); } setTo(key); };
  const choices = tokens.map((t) => {
    const mine = holdings.data?.find((h) => h.key === t.key);
    const rate = prices.data?.[t.key]?.usd;
    return { ...t, balance: mine ? num(mine.balance) : "", note: rate ? price(rate) : "" };
  });

  return (
    <Card className="space-y-3 p-5">
      <div>
        <h2 className="text-base font-semibold">Swap on GnoSwap</h2>
        <p className="text-xs text-muted">Live prices from the exchange on {network.name}.</p>
      </div>

      <div>
        <div className="mb-1 flex justify-between text-xs text-muted">
          <span>You pay</span>
          <span>
            {holdings.loading ? "Loading balance" : `You have ${tidy(fromUnits(held, tokenOf(from).decimals))}`}
            {spendable > 0n && <button type="button" onClick={() => setAmount(fromUnits(spendable, tokenOf(from).decimals))} className="-my-2 ml-1 px-2 py-2 font-medium text-accent hover:underline">Max</button>}
          </span>
        </div>
        <div className="flex gap-2">
          <input aria-label="Amount to pay" value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="0.0" className={cn(field, "flex-1 font-mono text-lg")} />
          <TokenPicker tokens={choices} value={from} onChange={pickFrom} label="Token to pay" className="w-36 shrink-0" />
        </div>
        <p className={cn("mt-1 min-h-4 text-xs", invalid || tooMuch ? "text-danger" : "text-muted")}>{invalid ? "Enter a number above 0." : tooMuch ? "That is more than you have." : worth(from, units)}</p>
      </div>

      <div className="flex justify-center">
        <button
          onClick={() => { setFrom(to); setTo(from); setAmount(""); }}
          aria-label="Switch direction"
          className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-muted transition-transform hover:rotate-180 hover:text-accent"
        >
          <ArrowDownUp size={16} />
        </button>
      </div>

      <div>
        <p className="mb-1 text-xs text-muted">You get, about</p>
        <div className="flex gap-2">
          <output className={cn(field, "flex flex-1 items-center font-mono text-lg")}>
            {quote.phase === "loading" ? <Loader2 size={16} className="animate-spin text-accent" /> : quote.phase === "ready" ? tidy(fromUnits(quote.received, tokenOf(to).decimals)) : "0.0"}
          </output>
          <TokenPicker tokens={choices} value={to} onChange={pickTo} label="Token to get" className="w-36 shrink-0" />
        </div>
        <p className={cn("mt-1 min-h-4 text-xs", quote.phase === "ready" ? "text-muted" : "text-danger")}>
          {same ? "Choose two different tokens." : quote.phase === "none" ? "No pool can fill this trade right now. Try a smaller amount." : quote.phase === "error" ? "Could not get a price. Try again in a moment." : quote.phase === "ready" ? worth(to, quote.received) : ""}
        </p>
      </div>

      <div>
        <p className="mb-1.5 text-xs text-muted">Cancel if the price moves more than</p>
        <div className="flex gap-1 rounded-xl border border-line bg-surface p-1 text-xs">
          {slippages.map(([label, value]) => (
            <button key={label} onClick={() => setSlippage(value)} aria-pressed={slippage === value} className={cn("h-9 flex-1 rounded-lg font-medium", slippage === value ? "bg-accent text-black" : "text-muted hover:text-ink")}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <dl className="space-y-2 rounded-xl bg-surface p-3 text-xs">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">You get at least</dt>
          <dd className="font-mono">{quote.phase === "ready" ? `${tidy(fromUnits(minimum, tokenOf(to).decimals))} ${tokenOf(to).symbol}` : "Enter an amount"}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Network fee</dt>
          <dd>Shown next</dd>
        </div>
      </dl>
      {to === NATIVE && <p className="text-xs text-muted">Any extra above the minimum arrives as wugnot, the wrapped form of GNOT.</p>}

      <Button onClick={review} disabled={quote.phase !== "ready" || !address || tooMuch || minimum <= 0n} className="w-full" size="lg">
        {address ? "Check this swap" : "Create a wallet to swap"}
      </Button>
    </Card>
  );
}

export default function SwapPage() {
  const { network } = useWallet();
  const { state } = useLocation();
  const market = useAsync(() => listTokens(network), [network], true);
  const tokens = useMemo(() => (market.data?.length ? [GNOT, ...market.data] : null), [market.data]);

  return (
    <div className="mx-auto w-full max-w-xl">
      {market.loading ? (
        <Card><RowSkeletons rows={4} /></Card>
      ) : market.error ? (
        <Card><ErrorNotice message="Could not reach GnoSwap." onRetry={market.reload} /></Card>
      ) : !tokens ? (
        <Card className="p-8 text-center text-sm text-muted">No tokens can be traded on {network.name} right now.</Card>
      ) : (
        <SwapForm key={`${network.id}-${state?.from}-${state?.to}-${state?.amount}`} tokens={tokens} initial={state} />
      )}
    </div>
  );
}
