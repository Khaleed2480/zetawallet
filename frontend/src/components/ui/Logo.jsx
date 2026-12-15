export default function Logo({ size = 28, showText = true }) {
  return (
    <div className="flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="zeta-g" x1="0" y1="0" x2="32" y2="32">
            <stop stopColor="#FB923C" />
            <stop offset="1" stopColor="#F97316" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="url(#zeta-g)" />
        <path d="M9 10h14l-9 12h9" stroke="#0B0B0B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {showText && <span className="font-semibold tracking-tight">Zetora Wallet</span>}
    </div>
  );
}