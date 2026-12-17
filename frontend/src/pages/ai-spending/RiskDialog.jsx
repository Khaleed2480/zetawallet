import { useState } from "react";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { hourText } from "@/services/ai/spending";
import { periods } from "./SpendingForm";

export default function RiskDialog({ form, onAccept, onCancel }) {
  const [accepted, setAccepted] = useState(false);
  const every = periods.find(([value]) => value === form.period)[1].toLowerCase();

  return (
    <ConfirmationModal open danger title="Let the AI spend your money?" confirmLabel="I accept, turn it on" confirmDisabled={!accepted} onConfirm={onAccept} onCancel={onCancel}>
      <p>
        It can spend up to <strong className="text-ink">{form.cap} GNOT {every}</strong> for {form.days} {form.days === 1 ? "day" : "days"}, without asking you each time.
      </p>
      <ul className="mt-3 list-disc space-y-2 pl-4">
        <li>The AI can get things wrong, and token prices can fall. You could lose everything up to the limit, again each time it restarts.</li>
        <li>Transactions cannot be undone.</li>
        <li>If someone steals the AI key, Gno.land still stops them at the limit.{form.canBuy && " The limit counts GNOT only, so any wrapped GNOT (WUGNOT) you hold is not protected by it."}</li>
        {form.canSell && <li>Selling has no limit on Gno.land, because the limit counts GNOT only. This app sells only when you type it, at the market price, and the GNOT comes back to you. Saying sell with no amount sells all of that token.</li>}
        {form.fromHour !== form.toHour && <li>The hours, {hourText(form.fromHour)} to {hourText(form.toHour)}, are kept by this app only. Gno.land does not enforce them.</li>}
      </ul>
      <label className="mt-4 flex items-start gap-2 text-ink">
        <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-1" />
        I understand the risk and I accept it.
      </label>
    </ConfirmationModal>
  );
}
