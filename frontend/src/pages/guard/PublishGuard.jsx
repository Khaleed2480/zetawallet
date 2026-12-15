import { useState } from "react";
import { Clock, Rocket } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import TransactionReview from "@/components/wallet/TransactionReview";
import { guardPathFor, publishGuardMessage } from "@/services/gno/guard";

// Publishes the Guard contract with the user's own key, on the selected network.
export default function PublishGuard({ address, network, waiting, onDone }) {
  const [messages, setMessages] = useState(null);

  if (messages) {
    return <TransactionReview title="Publish Zetora Guard" messages={messages} onCancel={() => setMessages(null)} onDone={() => { setMessages(null); onDone(); }} />;
  }

  if (waiting) {
    return (
      <Card className="p-5">
        <h2 className="flex items-center gap-2 text-base font-semibold"><Clock size={16} className="text-warning" /> Waiting for approval</h2>
        <p className="mt-2 text-sm text-muted">
          Your code is on {network.name}. Gno.land reviewers must enable it before it works. {network.isMainnet ? "On mainnet this often takes hours, sometimes days." : "On testnet this usually takes under a minute."}
        </p>
        <p className="mt-3 break-all font-mono text-xs">{guardPathFor(address)}</p>
        <Button variant="secondary" onClick={onDone} className="mt-4">Check again</Button>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <h2 className="flex items-center gap-2 text-base font-semibold"><Rocket size={16} className="text-accent" /> Guard is not on {network.name} yet</h2>
      <p className="mt-2 text-sm text-muted">
        Publish it from this wallet to turn on community warnings and spending limits. The code stays on chain for good, at this address:
      </p>
      <p className="mt-3 break-all rounded-xl bg-surface p-3 font-mono text-xs">{guardPathFor(address)}</p>
      <p className="mt-3 text-xs text-muted">Keep about 3 GNOT in this wallet. Contracts of this size lock roughly 1 to 2.5 GNOT as a storage deposit.</p>
      <Button onClick={() => setMessages([publishGuardMessage(address)])} className="mt-4">Check and publish</Button>
    </Card>
  );
}
