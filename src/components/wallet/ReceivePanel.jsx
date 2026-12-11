import { useState } from "react";
import { Copy, Check, TriangleAlert } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useWallet } from "@/hooks/useWallet";

export default function ReceivePanel() {
  const { address, network } = useWallet();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <Card className="space-y-4 p-5">
      <div>
        <h2 className="text-base font-semibold">Receive</h2>
        <p className="text-xs text-muted">Share your address to receive funds on {network?.name ?? "this network"}.</p>
      </div>

      <div className="mx-auto grid aspect-square w-full max-w-[200px] place-items-center rounded-2xl border border-dashed border-line bg-surface p-4 text-center text-xs text-muted">
        QR code placeholder
        <br />
        (generated once wired up)
      </div>

      <p className="break-all rounded-xl bg-surface p-3 text-center font-mono text-xs">{address}</p>

      <Button onClick={copy} variant="secondary" className="w-full">
        {copied ? <Check size={15} className="text-success" /> : <Copy size={15} />}
        {copied ? "Copied" : "Copy address"}
      </Button>

      <div className="flex gap-2 rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs text-warning">
        <TriangleAlert size={14} className="mt-0.5 shrink-0" />
        <p>
          Only send assets that {network?.name ?? "this network"} supports to this address. Sending from an
          unsupported network can mean permanent loss.
        </p>
      </div>
    </Card>
  );
}