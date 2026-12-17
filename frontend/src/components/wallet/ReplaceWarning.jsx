import { Link } from "react-router-dom";
import { TriangleAlert } from "lucide-react";
import { useWallet } from "@/hooks/useWallet";
import { shortAddress } from "@/lib/format";

// Shown when a wallet is already saved here. Nothing can replace it until the box is ticked.
export default function ReplaceWarning({ agreed, onChange }) {
  const { address } = useWallet();
  return (
    <div className="space-y-3 rounded-xl border border-danger/40 bg-danger/10 p-3 text-xs">
      <p className="flex gap-2 font-semibold text-danger"><TriangleAlert size={14} className="shrink-0" /> You already have a wallet here{address ? ` (${shortAddress(address)})` : ""}</p>
      <p>Continuing removes it from this device. Without its 24 words, you lose everything in it for good.</p>
      <label className="flex items-start gap-2">
        <input type="checkbox" checked={agreed} onChange={(e) => onChange(e.target.checked)} className="mt-0.5" />
        I have its 24 words written down.
      </label>
      <Link to="/app" className="inline-flex min-h-9 items-center font-semibold text-accent hover:underline">Keep my wallet and go back</Link>
    </div>
  );
}
