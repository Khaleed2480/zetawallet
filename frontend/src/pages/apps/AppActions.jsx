import { useState } from "react";
import { ChevronDown } from "lucide-react";
import Button from "@/components/ui/Button";
import { inputProblem } from "@/services/gno/apps";
import { toUnits } from "@/services/gno/units";
import { cn } from "@/lib/cn";

const field = "mt-1 h-11 w-full min-w-0 rounded-xl border border-line bg-card px-3 text-sm text-ink outline-none focus:border-accent";
const words = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/_/g, " ");

function ActionForm({ action, initial, onReview }) {
  const [values, setValues] = useState(() => Object.fromEntries(action.inputs.map((p) => [p.name, initial?.args?.[p.name] ?? (p.type === "bool" ? "false" : "")])));
  const [gnot, setGnot] = useState(initial?.gnot ?? "");
  const badGnot = gnot.trim() !== "" && toUnits(gnot) === null;
  const problems = action.inputs.map((p) => inputProblem(p, values[p.name]));

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onReview(action, values, gnot); }}
      className="space-y-3 border-t border-line p-3"
    >
      {action.inputs.map((p, i) => (
        <label key={p.name} className="block text-xs text-muted">
          {words(p.name)}
          {p.type === "bool" ? (
            <select value={values[p.name]} onChange={(e) => setValues({ ...values, [p.name]: e.target.value })} className={field}>
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
          ) : (
            <input value={values[p.name]} onChange={(e) => setValues({ ...values, [p.name]: e.target.value })} spellCheck={false} className={cn(field, "font-mono")} />
          )}
          {values[p.name] && problems[i] && <span className="mt-1 block text-danger">{problems[i]}</span>}
        </label>
      ))}
      <label className="block text-xs text-muted">
        GNOT to pay (leave empty if it is free)
        <input value={gnot} onChange={(e) => setGnot(e.target.value)} inputMode="decimal" placeholder="0" className={cn(field, "font-mono")} />
        {badGnot && <span className="mt-1 block text-danger">Enter a number.</span>}
      </label>
      <Button type="submit" className="w-full" disabled={badGnot || problems.some(Boolean)}>Check it first</Button>
    </form>
  );
}

// One button per thing an app can do. Opening one shows the blanks to fill.
export default function AppActions({ actions, initial, onReview }) {
  const [open, setOpen] = useState(initial?.func ?? null);
  return (
    <ul className="space-y-2">
      {actions.map((action) => (
        <li key={action.name} className="overflow-hidden rounded-xl border border-line bg-surface">
          <button type="button" aria-expanded={open === action.name} onClick={() => setOpen(open === action.name ? null : action.name)} className="flex min-h-11 w-full items-center justify-between gap-3 px-3 text-left text-sm font-medium hover:text-accent">
            {words(action.name)}
            <ChevronDown size={16} className={cn("shrink-0 transition-transform", open === action.name && "rotate-180")} />
          </button>
          {open === action.name && <ActionForm action={action} initial={initial?.func === action.name ? initial : null} onReview={onReview} />}
        </li>
      ))}
    </ul>
  );
}
