import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, Check } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useWallet } from "@/hooks/useWallet";

export default function ReceivePanel() {
  const { address, network } = useWallet();
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState("");

  useEffect(() => {
    if (!address) return;
    QRCode.toDataURL(address, { margin: 1, width: 240 }).then(setQr).catch(() => setQr(""));
  }, [address]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  if (!address) {
    return <Card className="p-6 text-center text-sm text-muted">Create or unlock a wallet to see your address.</Card>;
  }

  return (
    <Card className="space-y-4 p-5">
      <div>
        <h2 className="text-base font-semibold">Receive GNOT</h2>
        <p className="text-xs text-muted">Your address is the same on both networks. You are viewing {network.name}.</p>
      </div>

      <div className="mx-auto w-full max-w-[220px] rounded-2xl bg-white p-3">
        {qr ? (
          <img src={qr} alt={`QR code for ${address}`} className="w-full" />
        ) : (
          <div className="aspect-square animate-pulse rounded-lg bg-neutral-200" />
        )}
      </div>

      <p className="break-all rounded-xl bg-surface p-3 text-center font-mono text-xs">{address}</p>

      <Button onClick={copy} variant="secondary" className="w-full">
        {copied ? <Check size={15} className="text-success" /> : <Copy size={15} />}
        {copied ? "Copied" : "Copy address"}
      </Button>

      <p className="text-center text-[11px] text-muted">
        {network.faucet ? (
          <>Test coins have no real value. Get some at <a href={network.faucet} target="_blank" rel="noreferrer" className="text-accent hover:underline">faucet.gno.land</a>.</>
        ) : (
          "Coins on mainnet are real. Ask the sender to use Gno.land mainnet."
        )}
      </p>
    </Card>
  );
}