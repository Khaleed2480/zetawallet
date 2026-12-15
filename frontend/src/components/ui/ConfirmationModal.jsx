import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import Button from "./Button";

export default function ConfirmationModal({
  open, title, children, confirmLabel = "Confirm", onConfirm, onCancel,
  busy = false, confirmDisabled = false, danger = false,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && !busy && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4" onClick={() => !busy && onCancel()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-line bg-card p-5 sm:max-w-md sm:rounded-2xl"
      >
        <h2 className="text-base font-semibold">{title}</h2>
        <div className="mt-3 text-sm text-muted">{children}</div>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" onClick={onCancel} disabled={busy}>Cancel</Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm} disabled={busy || confirmDisabled}>
            {busy && <Loader2 size={15} className="animate-spin" />}
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}