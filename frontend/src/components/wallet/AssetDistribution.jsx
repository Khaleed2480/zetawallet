import { tokenValue, totalValue } from "@/lib/portfolio";

export default function AssetDistribution({ tokens }) {
  const total = totalValue(tokens);
  if (total <= 0) return null; // needs USD prices

  const rows = tokens
    .map((t) => ({ ...t, share: (tokenValue(t) / total) * 100 }))
    .sort((a, b) => b.share - a.share);

  return (
    <div>
      <div className="flex h-2 overflow-hidden rounded-full bg-elevated">
        {rows.map((r) => (
          <div key={r.symbol} style={{ width: `${r.share}%`, backgroundColor: r.color }} title={`${r.symbol} ${r.share.toFixed(1)}%`} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        {rows.map((r) => (
          <li key={r.symbol} className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: r.color }} />
            {r.symbol} {r.share.toFixed(1)}%
          </li>
        ))}
      </ul>
    </div>
  );
}