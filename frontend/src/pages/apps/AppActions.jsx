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

// Names that normally only work for whoever runs the app.
const OWNER = /^(init|set(?!approvalforall)|pause|unpause|halt|resume|upgrade|migrate|grant|revoke|transferownership|renounce|accept(owner|admin)|propose(owner|admin)|add(admin|owner|minter)|remove(admin|owner|minter)|withdrawfees|collectfees|emergency)/i;
const isOwnerAction = (name, isToken) => OWNER.test(name) || (isToken && /^(mint|burn)/i.test(name));

function ActionItem({ action, open, onToggle, initial, onReview }) {
  return (
    <li className="overflow-hidden rounded-xl border border-line bg-surface">
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-h-11 w-full items-center justify-between gap-3 px-3 text-left text-sm font-medium hover:text-accent">
        {words(action.name)}
        <ChevronDown size={16} className={cn("shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      {open && <ActionForm action={action} initial={initial} onReview={onReview} />}
    </li>
  );
}

// One button per thing an app can do. Opening one shows the blanks to fill.
export default function AppActions({ actions, initial, onReview, isToken = false }) {
  const [open, setOpen] = useState(initial?.func ?? null);
  const owner = actions.filter((a) => isOwnerAction(a.name, isToken) && a.name !== initial?.func);
  const list = (items) => (
    <ul className="space-y-2">
      {items.map((action) => (
        <ActionItem
          key={action.name}
          action={action}
          open={open === action.name}
          onToggle={() => setOpen(open === action.name ? null : action.name)}
          initial={initial?.func === action.name ? initial : null}
          onReview={onReview}
        />
      ))}
    </ul>
  );
  return (
    <div className="space-y-3">
      {list(actions.filter((a) => !owner.includes(a)))}
      {owner.length > 0 && (
        <details>
          <summary className="flex min-h-9 cursor-pointer items-center text-xs text-muted hover:text-ink">Owner actions ({owner.length}). These probably fail for you.</summary>
          <div className="mt-2">{list(owner)}</div>
        </details>
      )}
    </div>
  );
}
