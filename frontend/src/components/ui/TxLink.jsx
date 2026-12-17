import { ExternalLink } from "lucide-react";
import { txUrl } from "@/lib/explorer";
import { cn } from "@/lib/cn";

export default function TxLink({ hash, chainId, iconOnly = false, className }) {
  if (!hash || !chainId) return null;
  return (
    <a
      href={txUrl(hash, chainId)}
      target="_blank"
      rel="noreferrer"
      aria-label="View on Gnoscan"
      title="View on Gnoscan"
      className={cn("inline-flex items-center justify-center gap-1.5 text-xs font-medium text-accent hover:underline", className)}
    >
      {!iconOnly && "View on Gnoscan"}
      <ExternalLink size={14} />
    </a>
  );
}
