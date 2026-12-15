import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Eye, Globe, ShieldCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import { Skeleton } from "@/components/ui/Skeleton";
import ConnectGate from "@/components/wallet/ConnectGate";
import TransactionReview from "@/components/wallet/TransactionReview";
import { useWallet } from "@/hooks/useWallet";
import { networkById } from "@/services/gno/networks";
import { normalizeMessage } from "@/services/gno/messages";
import { getRequest, markSending, resolveRequest } from "@/services/wallet/siteBridge";
import { shortAddress } from "@/lib/format";

const plain = (value) => JSON.parse(JSON.stringify(value, (_, v) => (typeof v === "bigint" ? v.toString() : v)));

function outcomeFor({ status, hash, height, result, reason }) {
  if (status === "confirmed") {
    return { type: "TRANSACTION_SUCCESS", data: plain({ hash, height, checkTx: result?.check_tx, deliverTx: result?.deliver_tx }) };
  }
  if (status === "failed") return { type: "TRANSACTION_FAILED", data: { hash }, message: reason };
  return { type: "UNEXPECTED_ERROR", data: { hash }, message: "The result is unknown. Check the hash on chain." };
}

function Question({ icon: Icon, title, origin, children, yes, onYes, onNo }) {
  return (
    <Card className="space-y-4 p-5">
      <Icon size={28} className="text-accent" />
      <div>
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="mt-1 break-all font-mono text-sm">{origin}</p>
      </div>
      {children}
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" size="lg" onClick={onNo}>Reject</Button>
        <Button size="lg" onClick={onYes}>{yes}</Button>
      </div>
    </Card>
  );
}

// The window a website opens when it needs a decision from the user.
export default function SiteRequestPage() {
  const { id } = useParams();
  const { address, network, setNetwork, status } = useWallet();
  const [request, setRequest] = useState(undefined);

  useEffect(() => {
    getRequest(id).then(setRequest);
  }, [id]);

  const messages = useMemo(() => {
    if (request?.kind !== "transaction" || !address) return null;
    try {
      return request.payload.messages.map((m) => normalizeMessage(m, address));
    } catch {
      return null;
    }
  }, [request, address]);

  const answer = async (type, data, message) => {
    await resolveRequest(id, { type, data, message });
    window.close();
  };

  if (status === "loading" || request === undefined) return <Skeleton className="m-4 h-60" />;
  if (status !== "connected") return <ConnectGate fullScreen />;

  let body;
  if (!request) {
    body = <Card className="p-6 text-center text-sm text-muted">This request is closed. You can close this window.</Card>;
  } else if (request.kind === "connect") {
    body = (
      <Question icon={Globe} title="Connect to this site?" origin={request.origin} yes="Connect" onYes={() => answer("CONNECTION_SUCCESS")} onNo={() => answer("CONNECTION_REJECTED")}>
        <ul className="space-y-3 rounded-xl bg-surface p-4 text-sm">
          <li className="flex gap-3"><Eye size={16} className="mt-0.5 shrink-0 text-muted" /> It will see your address {shortAddress(address)}, your balance and your network.</li>
          <li className="flex gap-3"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-success" /> It cannot move anything without asking you each time.</li>
        </ul>
        <p className="text-xs text-muted">Check the web address above. Copies of real sites often change one letter.</p>
      </Question>
    );
  } else if (request.kind === "switch") {
    const next = networkById(request.payload.chainId);
    body = (
      <Question icon={Globe} title={`Switch to ${next.name}?`} origin={request.origin} yes="Switch" onYes={() => { setNetwork(next); answer("SWITCH_NETWORK_SUCCESS", { chainId: next.id }); }} onNo={() => answer("SWITCH_NETWORK_REJECTED")}>
        <p className="rounded-xl bg-surface p-4 text-sm">{next.isMainnet ? "Mainnet uses real GNOT. Anything you approve there costs real money." : "Testnet coins have no real value."}</p>
      </Question>
    );
  } else if (!messages || request.payload.chainId !== network.id) {
    body = (
      <Card className="space-y-4 p-5">
        <h1 className="text-xl font-semibold">We refused this request</h1>
        <p className="text-sm text-muted">{messages ? "Your network changed after the site asked." : "It is written for another account, or in a way this wallet does not understand."}</p>
        <Button className="w-full" size="lg" onClick={() => answer("INVALID_FORMAT")}>Close</Button>
      </Card>
    );
  } else {
    body = (
      <TransactionReview
        messages={messages}
        memo={request.payload.memo}
        site={request.origin}
        onSending={() => markSending(id)}
        onOutcome={(outcome) => { const { type, data, message } = outcomeFor(outcome); resolveRequest(id, { type, data, message }); }}
        onCancel={() => answer("TRANSACTION_REJECTED")}
        onDone={() => window.close()}
      />
    );
  }

  return (
    <div className="min-h-dvh bg-bg p-4">
      <div className="mx-auto max-w-lg space-y-4">
        <Logo />
        {body}
      </div>
    </div>
  );
}
