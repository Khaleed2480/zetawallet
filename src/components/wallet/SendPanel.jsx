import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import TransactionReview from "@/components/wallet/TransactionReview";
import { useWallet } from "@/hooks/useWallet";
import { useTokens } from "@/hooks/useWalletData";
import { sendMessage } from "@/services/gno/messages";
import { fromUnits, toUnits } from "@/services/gno/units";
import { isValidAddress } from "@/lib/address";

const field = "h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent";
const FEE_ROOM = 20_000n; // kept aside by the Max button for the network fee

export default function SendPanel() {
  const { state } = useLocation();
  const { address, status, readOnly, network } = useWallet();
  const tokens = useTokens();
  const [to, setTo] = useState(state?.to ?? "");
  const [amount, setAmount] = useState(state?.amount ?? "");
  const [messages, setMessages] = useState(null);

  if (status !== "connected" || readOnly) {
    return (
      <Card className="p-6 text-center">
        <h2 className="text-base font-semibold">{readOnly ? "Preview mode is read only" : "Unlock to send"}</h2>
        <p className="mt-2 text-sm text-muted">{readOnly ? "Sending needs a wallet you own." : "Create or unlock your wallet to send GNOT."}</p>
        {!readOnly && (
          <Button as={Link} to="/onboarding" className="mt-4 w-full">{status === "locked" ? "Unlock" : "Create a wallet"}</Button>
        )}
      </Card>
    );
  }

  if (messages) {
    return (
      <TransactionReview
        title={`Send ${amount} GNOT`}
        messages={messages}
        onCancel={() => setMessages(null)}
        onDone={({ status: result }) => {
          setMessages(null);
          tokens.reload();
          if (result === "confirmed") {
            setTo("");
            setAmount("");
          }
        }}
      />
    );
  }

  if (tokens.loading) return <Skeleton className="h-80 w-full" />;

  const balance = tokens.data?.find((t) => t.key === "ugnot")?.units ?? null;
  const recipient = to.trim();
  const units = toUnits(amount);
  const self = recipient === address;
  const addressError = !recipient ? "" : !isValidAddress(recipient) ? "That is not a valid Gno address. Check for a missing or wrong character." : self ? "That is your own address." : "";
  const amountError = !amount ? "" : units === null || units <= 0n ? "Enter an amount above 0, with up to 6 decimals." : balance !== null && units > balance ? "That is more than your balance." : "";
  const ready = recipient && units && !addressError && !amountError;

  return (
    <Card className="space-y-4 p-5">
      <div>
        <h2 className="text-base font-semibold">Send GNOT</h2>
        <p className="text-xs text-muted">
          {network.name}. {balance === null ? "Balance unavailable right now." : `Balance ${fromUnits(balance)} GNOT.`}
        </p>
      </div>

      <label className="block text-xs text-muted">
        Recipient address
        <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="g1…" spellCheck={false} autoComplete="off" className={`${field} mt-1 font-mono`} />
        {addressError && <span className="mt-1 block text-danger">{addressError}</span>}
      </label>

      <div className="text-xs text-muted">
        <div className="flex justify-between">
          <label htmlFor="send-amount">Amount (GNOT)</label>
          {balance > FEE_ROOM && (
            <button type="button" onClick={() => setAmount(fromUnits(balance - FEE_ROOM))} className="text-accent hover:underline">Max</button>
          )}
        </div>
        <input id="send-amount" value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="0.0" className={`${field} mt-1 font-mono`} />
        {amountError && <span className="mt-1 block text-danger">{amountError}</span>}
      </div>

      <Button onClick={() => setMessages([sendMessage(address, recipient, units)])} disabled={!ready} className="w-full" size="lg">
        Check this transfer
      </Button>
    </Card>
  );
}
