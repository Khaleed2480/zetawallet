import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { resolveAction } from "@/lib/aiActions";

export default function ActionChip({ action }) {
  const navigate = useNavigate();
  const target = resolveAction(action);
  if (!target) return null;

  return (
    <button
      onClick={() => navigate(target.to, { state: target.state })}
      className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent/20"
    >
      {action.label}
      <ArrowRight size={13} />
    </button>
  );
}