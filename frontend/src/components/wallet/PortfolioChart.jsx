// Points sit at their true distance in time, so a week never looks as short as an hour.
export default function PortfolioChart({ data, height = 160 }) {
  const W = 600;
  const pad = 8;
  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = data[0].hoursAgo || 1;

  const x = (d) => W - pad - (d.hoursAgo / span) * (W - pad * 2);
  const y = (v) => height - pad - ((v - min) / (max - min || 1)) * (height - pad * 2);

  const line = data.map((d, i) => `${i ? "L" : "M"}${x(d)},${y(d.value)}`).join(" ");
  const area = `${line} L${W - pad},${height} L${pad},${height} Z`;

  return (
    <div>
      <svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" role="img" aria-label="Value of what you hold today, at past prices">
        <defs>
          <linearGradient id="area-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0.35" />
            <stop offset="1" stopColor="var(--color-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#area-g)" />
        <path d={line} fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-2 flex justify-between text-xs text-muted">
        <span>{data[0].label}</span>
        <span>What you hold now, at past prices</span>
        <span>Now</span>
      </div>
    </div>
  );
}
