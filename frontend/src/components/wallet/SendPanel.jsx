import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import TokenPicker from "@/components/wallet/TokenPicker";
import TransactionReview from "@/components/wallet/TransactionReview";
import UnlockForm from "@/components/wallet/UnlockForm";
import { useWallet } from "@/hooks/useWallet";
import { useTokens } from "@/hooks/useWalletData";
import { sendMessage, tokenCall } from "@/services/gno/messages";
import { NATIVE } from "@/services/gno/gnoswap";
import { fromUnits, toUnits } from "@/services/gno/units";
import { isValidAddress } from "@/lib/address";
import { num, usd } from "@/lib/format";
import { tokenValue } from "@/lib/portfolio";

const field = "h-12 w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent";
const FEE_ROOM = 50_000n; // kept aside by the Max button for the network fee

export default function SendPanel() {
  const { state } = useLocation();
  const { address, status, readOnly, network } = useWallet();
  const tokens = useTokens();
  const [to, setTo] = useState(state?.to ?? "");
  const [amount, setAmount] = useState(state?.amount ?? "");
  const [wanted, setWanted] = useState(state?.token ?? NATIVE);
  const [pending, setPending] = useState(null);

  if (status === "locked") return <Card className="p-6"><UnlockForm /></Card>;
  if (status !== "connected" || readOnly) {
    return (
      <Card className="p-6 text-center">
        <h2 className="text-base font-semibold">{readOnly ? "Preview mode is read only" : "No wallet yet"}</h2>
        <p className="mt-2 text-sm text-muted">{readOnly ? "Sending needs a wallet you own." : "Create or import a wallet to send tokens."}</p>
        {!readOnly && <Button as={Link} to="/onboarding" className="mt-4 w-full">Create or import a wallet</Button>}
      </Card>
    );
  }

  if (pending) {
    return (
      <TransactionReview
        title={pending.title}
        messages={pending.messages}
        onCancel={() => setPending(null)}
        onDone={({ status: result }) => {
          setPending(null);
          tokens.reload();
          if (result === "confirmed") {
            setTo("");
            setAmount("");
          }
        }}
      />
    );
  }

  if (tokens.loading) return <Skeleton className="h-96 w-full" />;

  const held = tokens.data ?? [];
  const token = held.find((t) => t.key === wanted) ?? held.find((t) => t.symbol.toUpperCase() === wanted.toUpperCase());
  const missing = !token && wanted !== NATIVE;
  const native = !token || token.key === NATIVE;
  const symbol = token?.symbol ?? "GNOT";
  const decimals = token?.decimals ?? 6;
  const balance = token?.units ?? null;
  const spendable = balance === null ? 0n : native ? balance - FEE_ROOM : balance;
  const recipient = to.trim();
  const units = toUnits(amount, decimals);
  const self = recipient === address;
  const addressError = !recipient ? "" : !isValidAddress(recipient) ? "That is not a valid Gno address. Check for a missing or wrong character." : self ? "That is your own address." : "";
  const amountError = !amount ? "" : units === null || units <= 0n ? `Enter an amount above 0, with up to ${decimals} decimals.` : balance !== null && units > balance ? "That is more than your balance." : "";
  const ready = token && recipient && units && !addressError && !amountError;

  const choices = held.map((t) => ({ key: t.key, symbol: t.symbol, name: t.name, color: t.color, logo: t.logo, balance: num(t.balance), note: t.price ? usd(tokenValue(t)) : "" }));

  const review = () =>
    setPending({
      title: `Send ${amount} ${symbol}`,
      messages: [native ? sendMessage(address, recipient, units) : tokenCall(address, token.key, "Transfer", [recipient, units])],
    });

  return (
    <Card className="space-y-4 p-5">
      <div>
        <h2 className="text-base font-semibold">Send {missing ? "tokens" : symbol}</h2>
        <p className="text-xs text-muted">{network.isMainnet ? "This is real money, and a sent payment cannot be taken back." : "Test coins have no real value."}</p>
      </div>

      {missing && <p className="rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs">You do not hold {wanted} on {network.name}. Choose a token you have.</p>}

      <div className="text-xs text-muted">
        <p className="mb-1">Token</p>
        <TokenPicker tokens={choices} value={token?.key} onChange={(key) => { setWanted(key); setAmount(""); }} label="Token to send" className="w-full" />
        {token && <p className="mt-1">You have {token.balanceText} {symbol}</p>}
      </div>

      <label className="block text-xs text-muted">
        Recipient address
        <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="g1…" spellCheck={false} autoComplete="off" className={`${field} mt-1 font-mono text-ink`} />
        {addressError && <span className="mt-1 block text-danger">{addressError}</span>}
      </label>

      <div className="text-xs text-muted">
        <div className="flex items-center justify-between">
          <label htmlFor="send-amount">Amount ({symbol})</label>
          {spendable > 0n && (
            <button type="button" onClick={() => setAmount(fromUnits(spendable, decimals))} className="-my-2 px-2 py-2 font-medium text-accent hover:underline">Max</button>
          )}
        </div>
        <input id="send-amount" value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="0.0" className={`${field} mt-1 font-mono text-ink`} />
        <span className={`mt-1 block min-h-4 ${amountError ? "text-danger" : ""}`}>
          {amountError || (balance === null ? "Balance unavailable right now." : token.price != null && units ? `About ${usd(Number(fromUnits(units, decimals)) * token.price)}` : "")}
        </span>
      </div>

      <Button onClick={review} disabled={!ready} className="w-full" size="lg">Check this transfer</Button>
    </Card>
  );
}
