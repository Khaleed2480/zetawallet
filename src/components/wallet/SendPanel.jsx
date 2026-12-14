import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { ShieldCheck, CircleCheck, CircleX, Loader2, TriangleAlert } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import RiskIndicator from "@/components/ui/RiskIndicator";
import { Skeleton } from "@/components/ui/Skeleton";
import { useWallet } from "@/hooks/useWallet";
import { useTokens } from "@/hooks/useWalletData";
import { useAsync } from "@/hooks/useAsync";
import { getSendFee, getAddressRisk, getTxStatus } from "@/services/chain/send";
import { sendGnot } from "@/services/wallet/gnoSend";
import { isValidAddress } from "@/lib/address";
import { num, shortAddress } from "@/lib/format";

const field = "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent";

export default function SendPanel() {
  const { state } = useLocation();
  const { address, status, readOnly } = useWallet();
  const tokens = useTokens();
  const fee = useAsync(() => getSendFee(), [], true);

  const [to, setTo] = useState("");
  const [amount, setAmount] = useState(state?.amount ?? "");
  const [step, setStep] = useState("form"); // form | review | waiting | pending | success | failed
  const [risk, setRisk] = useState(null);
  const [toError, setToError] = useState("");
  const [checking, setChecking] = useState(false);
  const [hash, setHash] = useState("");
  const [failMsg, setFailMsg] = useState("");
  const [slow, setSlow] = useState(false);

  // After the wallet broadcasts, ask the backend until the transfer is indexed.
  useEffect(() => {
    if (step !== "pending" || !hash) return;
    let cancelled = false;
    let tries = 0;
    const tick = async () => {
      tries += 1;
      try {
        const r = await getTxStatus(hash);
        if (cancelled) return;
        if (r.status === "success") return setStep("success");
        if (r.status === "failed") {
          setFailMsg("The network reported that this transfer failed. A fee may still apply.");
          return setStep("failed");
        }
      } catch {
        /* keep trying */
      }
      if (tries >= 30) return setSlow(true);
      if (!cancelled) setTimeout(tick, 5000);
    };
    const first = setTimeout(tick, 4000);
    return () => {
      cancelled = true;
      clearTimeout(first);
    };
  }, [step, hash]);

  if (status !== "connected" || readOnly) {
    return (
      <Card className="p-6 text-center">
        <h2 className="text-base font-semibold">{readOnly ? "Preview mode is read-only" : "Unlock to send"}</h2>
        <p className="mt-2 text-sm text-muted">
          {readOnly ? "Sending needs a wallet you own." : "Create or unlock your wallet to send GNOT."}
        </p>
        {!readOnly && (
          <Button as={Link} to="/onboarding" className="mt-4 w-full">
            {status === "locked" ? "Unlock" : "Create a wallet"}
          </Button>
        )}
      </Card>
    );
  }

  if (tokens.loading || !tokens.data) return <Skeleton className="h-80 w-full" />;

  const balance = tokens.data.find((t) => t.symbol === "GNOT")?.balance ?? 0;
  const feeGnot = fee.data?.fee ? parseFloat(fee.data.fee) : null;
  const amountNum = parseFloat(amount);

  const addrFormatError = to && !isValidAddress(to) ? "Enter a valid Gno address (g1 followed by 38 characters)." : "";
  const sameAddress = to.trim().toLowerCase() === address?.toLowerCase();
  const amountError =
    amount && !(amountNum > 0)
      ? "Enter an amount greater than 0."
      : amountNum + (feeGnot ?? 0) > balance
      ? "Amount plus fee is more than your balance."
      : "";
  const ready = isValidAddress(to) && !sameAddress && amountNum > 0 && !amountError;

  const reset = () => {
    setStep("form");
    setRisk(null);
    setHash("");
    setFailMsg("");
    setSlow(false);
    setToError("");
  };

  const review = async () => {
    setChecking(true);
    setToError("");
    try {
      setRisk(await getAddressRisk(to));
      setStep("review");
    } catch (e) {
      if (e.status === 422) setToError("The network does not accept this address. Check it and try again.");
      else {
        setRisk(null); // address check unavailable: still allow review, with a warning
        setStep("review");
      }
    } finally {
      setChecking(false);
    }
  };

  const approve = async () => {
    setStep("waiting");
    try {
      const h = await sendGnot(to.trim(), amountNum, feeGnot);
      setHash(typeof h === "string" ? h : String(h?.hash ?? h));
      setStep("pending");
    } catch (e) {
      console.error("Send failed:", e);
      const msg = String(e?.message ?? e);
      setFailMsg(
        msg === "LOCKED"
          ? "Your wallet is locked. Unlock it and try again."
          : /fetch|network|cors/i.test(msg)
          ? "Could not reach the Onyx network from this page. Try sending from the Zetora Wallet extension. Nothing was sent."
          : "The transfer could not be sent. Nothing was sent."
      );
      setStep("failed");
    }
  };

  if (step === "waiting") {
    return (
      <Card className="p-8 text-center">
        <Loader2 size={28} className="mx-auto animate-spin text-accent" />
        <h2 className="mt-4 text-lg font-semibold">Signing and sending…</h2>
        <p className="mt-2 text-sm text-muted">Your wallet is signing this transfer on your device.</p>
      </Card>
    );
  }

  if (step === "pending") {
    return (
      <Card className="p-8 text-center">
        <Loader2 size={28} className="mx-auto animate-spin text-accent" />
        <h2 className="mt-4 text-lg font-semibold">Submitted. Waiting for confirmation.</h2>
        <p className="mt-2 text-sm text-muted">
          {slow ? "Confirmation is taking longer than usual. The transfer may still go through. Check Transactions in a moment." : "This usually takes a few seconds."}
        </p>
        <p className="mt-3 break-all rounded-lg bg-surface p-3 font-mono text-xs">{hash}</p>
        {slow && <Button onClick={reset} variant="secondary" className="mt-4 w-full">Send another</Button>}
      </Card>
    );
  }

  if (step === "success") {
    return (
      <Card className="p-8 text-center">
        <CircleCheck size={32} className="mx-auto text-success" />
        <h2 className="mt-4 text-lg font-semibold">Transfer confirmed</h2>
        <p className="mt-2 text-sm text-muted">{num(amountNum)} GNOT was sent to {shortAddress(to.trim())}.</p>
        <p className="mt-3 break-all rounded-lg bg-surface p-3 font-mono text-xs">{hash}</p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button as={Link} to="/app/transactions" variant="secondary">View transactions</Button>
          <Button onClick={reset}>Send another</Button>
        </div>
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
        <h2 className="text-base font-semibold">Review transfer</h2>
        <dl className="mt-4 space-y-3 text-sm">
          {[
            ["Sending", `${num(amountNum)} GNOT`],
            ["To", to.trim()],
            ["From", address],
            ["Network", "Gno.land Onyx testnet"],
            ["Estimated fee", feeGnot != null ? `${num(feeGnot)} GNOT` : "Unavailable"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="shrink-0 text-muted">{k}</dt>
              <dd className="min-w-0 break-all text-right font-mono text-xs">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 rounded-xl border border-line bg-surface p-3">
          {risk ? (
            <>
              <RiskIndicator level={risk.level} />
              <p className="mt-2 text-xs text-muted">{risk.reason}</p>
            </>
          ) : (
            <p className="flex items-start gap-2 text-xs text-warning">
              <TriangleAlert size={14} className="mt-0.5 shrink-0" />
              The address check is unavailable. Check the full address yourself.
            </p>
          )}
          <p className="mt-2 text-[11px] text-muted">
            Transfers cannot be reversed. This is an observation, not a guarantee the address is safe.
          </p>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" onClick={() => setStep("form")}>Edit</Button>
          <Button onClick={approve}>Confirm and send</Button>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
          <ShieldCheck size={11} /> Testnet only. Signed on your device. The AI never signs.
        </p>
      </Card>
    );
  }

  return (
    <Card className="space-y-4 p-5">
      <div>
        <h2 className="text-base font-semibold">Send GNOT</h2>
        <p className="text-xs text-muted">Gno.land Onyx testnet. Balance {num(balance)} GNOT.</p>
      </div>

      {state?.token && state.token !== "GNOT" && (
        <p className="rounded-lg bg-warning/10 p-3 text-xs text-warning">Only GNOT can be sent for now.</p>
      )}

      <label className="block text-xs text-muted">
        Recipient address
        <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="g1…" spellCheck={false} className={`${field} mt-1 font-mono`} />
        {(addrFormatError || toError) && <span className="mt-1 block text-danger">{addrFormatError || toError}</span>}
        {sameAddress && <span className="mt-1 block text-danger">That is your own address.</span>}
      </label>

      <label className="block text-xs text-muted">
        <span className="flex justify-between">
          Amount (GNOT)
          <button
            type="button"
            onClick={() => setAmount(String(Math.max(0, Math.floor((balance - (feeGnot ?? 0)) * 1e6) / 1e6)))}
            className="text-accent hover:underline"
          >
            Max
          </button>
        </span>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="0.0" className={`${field} mt-1`} />
        {amountError && <span className="mt-1 block text-danger">{amountError}</span>}
      </label>

      <div className="flex justify-between rounded-xl bg-surface px-3 py-2.5 text-xs">
        <span className="text-muted">Estimated fee</span>
        <span className="font-mono">{feeGnot != null ? `${num(feeGnot)} GNOT` : fee.loading ? "Estimating…" : "Unavailable"}</span>
      </div>

      <Button onClick={review} disabled={!ready || checking} className="w-full" size="lg">
        {checking ? "Checking address…" : "Review transfer"}
      </Button>
    </Card>
  );
}