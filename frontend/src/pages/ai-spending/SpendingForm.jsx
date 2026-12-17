import { ArrowDownLeft, ArrowUpRight, Send } from "lucide-react";
import Card from "@/components/ui/Card";
import { hourText } from "@/services/ai/spending";
import { toUnits } from "@/services/gno/units";

const field = "mt-1 h-11 w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-accent";
const HOUR = 3600;
export const periods = [[HOUR, "Every hour"], [24 * HOUR, "Every day"], [7 * 24 * HOUR, "Every week"]];
export const lengths = [[1, "1 day"], [7, "7 days"], [30, "30 days"]];
const hours = Array.from({ length: 24 }, (_, h) => h);

export const defaults = { cap: "10", period: 24 * HOUR, days: 7, canBuy: true, canSell: false, canSend: false, fromHour: 0, toHour: 0 };

// Only these are stored on Gno.land. The other choices are kept by this app and change for free.
export const needsNewKey = (form, saved) => ["cap", "period", "days", "canBuy", "canSend"].some((name) => form[name] !== saved?.[name]);

export function problemWith(form) {
  if (!toUnits(form.cap)) return "Enter a limit above 0.";
  if (!form.canBuy && !form.canSend) return "Turn on buying or sending. Selling works together with one of them.";
  return null;
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="block min-w-0 text-xs text-muted">
      {label}
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className={field}>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  );
}

function Choice({ icon: Icon, checked, onChange, title, detail }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface p-3 transition-colors hover:border-muted has-checked:border-accent has-checked:bg-accent/8">
      <span className={`grid size-9 shrink-0 place-items-center rounded-lg transition-colors ${checked ? "bg-accent/15 text-accent" : "bg-elevated text-muted"}`}>
        <Icon size={16} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-xs text-muted">{detail}</span>
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export default function SpendingForm({ form, onChange, children }) {
  const set = (name) => (value) => onChange({ ...form, [name]: value });
  const allDay = form.fromHour === form.toHour;
  const problem = problemWith(form);

  return (
    <Card className="space-y-4 p-5">
      <div className="grid grid-cols-2 gap-3">
        <label className="block min-w-0 text-xs text-muted">
          Limit in GNOT
          <input value={form.cap} onChange={(e) => set("cap")(e.target.value)} inputMode="decimal" className={`${field} font-mono`} />
        </label>
        <Select label="Limit starts again" value={form.period} onChange={set("period")} options={periods} />
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-xs text-muted">What it may do</legend>
        <Choice icon={ArrowDownLeft} checked={form.canBuy} onChange={set("canBuy")} title="Buy tokens with GNOT" detail="On GnoSwap. The tokens go to your wallet." />
        <Choice icon={ArrowUpRight} checked={!!form.canSell} onChange={set("canSell")} title="Sell tokens for GNOT" detail="When you say sell it. The GNOT comes back to your wallet." />
        <Choice icon={Send} checked={form.canSend} onChange={set("canSend")} title="Send GNOT to people" detail="More risky. A sent payment cannot be taken back." />
      </fieldset>

      <div>
        <p className="text-xs text-muted">Hours it may spend</p>
        <div className="grid grid-cols-2 gap-3">
          <Select label="From" value={form.fromHour} onChange={set("fromHour")} options={hours.map((h) => [h, hourText(h)])} />
          <Select label="Until" value={form.toHour} onChange={set("toHour")} options={hours.map((h) => [h, hourText(h)])} />
        </div>
        <p className="mt-1 text-xs text-muted">{allDay ? "The same time twice means all day." : "In this device's time."}</p>
      </div>

      <Select label="Turns itself off after" value={form.days} onChange={set("days")} options={lengths} />

      {problem && <p className="text-xs text-danger" role="alert">{problem}</p>}
      {children}
    </Card>
  );
}
