import { useState } from "react";
import { useLocation } from "react-router-dom";
import SendPanel from "@/components/wallet/SendPanel";
import ReceivePanel from "@/components/wallet/ReceivePanel";
import { cn } from "@/lib/cn";

export default function SendReceivePage() {
  const { state } = useLocation();
  const [tab, setTab] = useState(state?.tab ?? "send");

  return (
    <div className="mx-auto w-full max-w-xl space-y-4">
      <div className="flex rounded-xl border border-line bg-surface p-1 text-sm">
        {["send", "receive"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "h-9 flex-1 rounded-lg font-medium capitalize transition-colors",
              tab === t ? "bg-accent text-black" : "text-muted hover:text-ink"
            )}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "send" ? <SendPanel /> : <ReceivePanel />}
    </div>
  );
}