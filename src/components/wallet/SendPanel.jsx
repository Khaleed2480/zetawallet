import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck, CircleCheck, CircleX, Sparkles, Loader2 } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RiskIndicator from "@/components/ui/RiskIndicator";
import { Skeleton } from "@/components/ui/Skeleton";
import { useWallet } from "@/hooks/useWallet";
import { useTokens } from "@/hooks/useWalletData";
import { useAsync } from "@/hooks/useAsync";
import { estimateFee, sendNative } from "@/services/wallet/walletProvider";
import { isValidAddress } from "@/lib/address";
import { usd, num, shortAddress } from "@/lib/format";

const field =
  "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent";

export default function SendPanel() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { address, network } = useWallet();
  const tokens = useTokens();
  const fee = useAsync(() => estimateFee(), [], true);

  const [symbol, setSymbol] = useState(state?.token ?? "");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState(state?.amount ?? "");
  const [step, setStep] = useState("form"); // form | review | waiting | success | failed
  const [hash, setHash] = useState("");
  const [failMsg, setFailMsg] = useState("");

  if (tokens.loading || !tokens.data) return <Skeleton className="h-80 w-full" />;
  if (tokens.data.length === 0) {
    return <Card className="p-6 text-center text-sm text-muted">No assets found in this wallet yet.</Card>;
  }

  const selected = tokens.data.find((t) => t.symbol === symbol) ?? tokens.data[0];
  const prefillMissing = state?.token && !tokens.data.some((t) => t.symbol === state.token);
  const canSendToken = selected.symbol === "ETH"; // other tokens need the backend
  const amountNum = parseFloat(amount);
  const feeEth = fee.data ?? null;

  const toError = to && !isValidAddress(to) ? "Enter a valid address (0x followed by 40 characters)." : "";
  const amountError =
    amount && !(amountNum > 0)
      ? "Enter an amount greater than 0."
      : amountNum > selected.balance
      ? "Amount is more than your balance."
      : "";
  const ready = canSendToken && isValidAddress(to) && amountNum > 0 && !amountError;

  const reset = () => {
    setStep("form");
    setHash("");
    setFailMsg("");
  };

  const approve = async () => {
    setStep("waiting");
    try {
      const h = await sendNative(address, to.trim(), amountNum);
      setHash(h);
      setStep("success");
    } catch (e) {
      console.error("Send failed:", e);
      setFailMsg(
        e?.code === 4001
          ? "You rejected the request in your wallet. Nothing was sent."
          : "The wallet could not send this transaction. Nothing was sent."
      );
      setStep("failed");
    }
  };

  if (step === "waiting") {
    return (
      <Card className="p-8 text-center">
        <Loader2 size={28} className="mx-auto animate-spin text-accent" />
        <h2 className="mt-4 text-lg font-semibold">Waiting for your wallet</h2>
        <p className="mt-2 text-sm text-muted">
          Open MetaMask, review the transaction and approve or reject it. Zetora Wallet cannot sign for you.
        </p>
      </Card>
    );
  }

  if (step === "success") {
    return (
      <Card className="p-8 text-center">
        <CircleCheck size={32} className="mx-auto text-success" />
        <h2 className="mt-4 text-lg font-semibold">Transaction submitted</h2>
        <p className="mt-2 text-sm text-muted">Your wallet approved and broadcast it. It may take a moment to confirm.</p>
        <p className="mt-3 break-all rounded-lg bg-surface p-3 font-mono text-xs">{hash}</p>
        <Button onClick={reset} variant="secondary" className="mt-5 w-full">Send another</Button>
      </Card>
    );
  }

  if (step === "failed") {
    return (
      <Card className="p-8 text-center">
        <CircleX size={32} className="mx-auto text-danger" />
        <h2 className="mt-4 text-lg font-semibold">Not sent</h2>
        <p className="mt-2 text-sm text-muted">{failMsg}</p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button onClick={() => setStep("review")} variant="secondary">Back to review</Button>
          <Button onClick={reset}>Start over</Button>
        </div>
      </Card>
    );
  }

  if (step === "review") {
    return (
      <Card className="p-5">
        <h2 className="text-base font-semibold">Review transaction</h2>
        <dl className="mt-4 space-y-3 text-sm">
          {[
            ["Sending", `${num(amountNum)} ${selected.symbol}`],
            ["To", shortAddress(to.trim())],
            ["From", shortAddress(address)],
            ["Network", selected.network],
            ["Estimated fee", feeEth ? `${num(feeEth)} ETH (${usd(feeEth * selected.price)})` : "Unavailable"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-muted">{k}</dt>
              <dd className="min-w-0 break-all text-right font-mono text-xs">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 rounded-xl border border-line bg-surface p-3">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-xs font-semibold">
              <Sparkles size={13} className="text-accent" /> Pre-send check
            </p>
            <RiskIndicator level="review" label="Check the address" />
          </div>
          <p className="mt-2 text-xs text-muted">
            This sends {num(amountNum)} {selected.symbol} directly to the address above. It is not a contract
            approval. Blockchain transfers cannot be reversed, so confirm the full address and network. This is a
            basic format check, not a guarantee the address is safe.
          </p>
          <button
            onClick={() =>
              navigate("/app/assistant", {
                state: { prompt: `Explain what happens when I send ${amount} ${selected.symbol} to ${shortAddress(to.trim())}` },
              })
            }
            className="mt-2 text-xs text-accent hover:underline"
          >
            Ask the AI about this →
          </button>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" onClick={() => setStep("form")}>Edit</Button>
          <Button onClick={approve}>Continue to wallet</Button>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
          <ShieldCheck size={11} /> Your wallet shows the final approval. You sign there, not here.
        </p>
      </Card>
    );
  }

  return (
    <Card className="space-y-4 p-5">
      <div>
        <h2 className="text-base font-semibold">Send</h2>
        <p className="text-xs text-muted">Network: {network?.name ?? "—"}. Your wallet signs the final transaction.</p>
      </div>

      {prefillMissing && (
        <p className="rounded-lg bg-warning/10 p-3 text-xs text-warning">
          {state.token} isn't in your wallet list yet, so I selected {selected.symbol} instead.
        </p>
      )}

      <label className="block text-xs text-muted">
        Token
        <select value={selected.symbol} onChange={(e) => setSymbol(e.target.value)} className={`${field} mt-1`}>
          {tokens.data.map((t) => (
            <option key={t.symbol + t.network} value={t.symbol}>
              {t.symbol} · {t.network} · balance {num(t.balance)}
            </option>
          ))}
        </select>
      </label>
      {!canSendToken && (
        <p className="text-xs text-warning">Sending {selected.symbol} needs the backend and isn't available yet.</p>
      )}

      <label className="block text-xs text-muted">
        Recipient address
        <input
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder="0x…"
          spellCheck={false}
          className={`${field} mt-1 font-mono`}
        />
        {toError && <span className="mt-1 block text-danger">{toError}</span>}
      </label>

      <label className="block text-xs text-muted">
        <span className="flex justify-between">
          Amount
          <button type="button" onClick={() => setAmount(String(selected.balance))} className="text-accent hover:underline">
            Max {num(selected.balance)}
          </button>
        </span>
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          inputMode="decimal"
          placeholder="0.0"
          className={`${field} mt-1`}
        />
        {amountError ? (
          <span className="mt-1 block text-danger">{amountError}</span>
        ) : (
          amountNum > 0 && <span className="mt-1 block">≈ {usd(amountNum * selected.price)}</span>
        )}
      </label>

      <div className="flex justify-between rounded-xl bg-surface px-3 py-2.5 text-xs">
        <span className="text-muted">Estimated fee</span>
        <span className="font-mono">
          {feeEth ? `${num(feeEth)} ETH (${usd(feeEth * selected.price)})` : fee.loading ? "Estimating…" : "Unavailable"}
        </span>
      </div>

      <Button onClick={() => setStep("review")} disabled={!ready} className="w-full" size="lg">
        Review transaction
      </Button>
    </Card>
  );
}