import TokenLogo from "./TokenLogo";
import { num, usd, pct } from "@/lib/format";
import { tokenValue } from "@/lib/portfolio";

export default function TokenRow({ token }) {
  const priced = token.price != null;
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <TokenLogo token={token} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{token.symbol}</p>
        <p className="truncate text-xs text-muted">{token.name}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-sm font-medium">{priced ? usd(tokenValue(token)) : `${num(token.balance)} ${token.symbol}`}</p>
        <p className="font-mono text-xs text-muted">
          {priced ? `${num(token.balance)} ${token.symbol}` : "USD unavailable"}
          {token.change != null && (
            <span className={token.change >= 0 ? "text-success" : "text-danger"}> {pct(token.change)}</span>
          )}
        </p>
      </div>
    </div>
  );
}