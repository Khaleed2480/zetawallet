import Card from "@/components/ui/Card";
import { hourText } from "@/services/ai/spending";
import { toUnits } from "@/services/gno/units";

const field = "mt-1 h-11 w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-accent";
const HOUR = 3600;
export const periods = [[HOUR, "Every hour"], [24 * HOUR, "Every day"], [7 * 24 * HOUR, "Every week"]];
export const lengths = [[1, "1 day"], [7, "7 days"], [30, "30 days"]];
const hours = Array.from({ length: 24 }, (_, h) => h);

export const defaults = { cap: "10", period: 24 * HOUR, days: 7, canBuy: true, canSend: false, fromHour: 0, toHour: 0 };

export function problemWith(form) {
  if (!toUnits(form.cap)) return "Enter a limit above 0.";
  if (!form.canBuy && !form.canSend) return "Choose at least one thing the AI may do.";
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

function Check({ checked, onChange, title, detail }) {
  return (
    <label className="flex min-h-11 items-start gap-3 rounded-xl bg-surface p-3">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1" />
      <span>
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-xs text-muted">{detail}</span>
      </span>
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
        <legend className="mb-1 text-xs text-muted">What it may do</legend>
        <Check checked={form.canBuy} onChange={set("canBuy")} title="Buy tokens with GNOT" detail="On GnoSwap. The tokens go to your wallet." />
        <Check checked={form.canSend} onChange={set("canSend")} title="Send GNOT to people" detail="More risky. A sent payment cannot be taken back." />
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
