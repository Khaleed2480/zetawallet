import { useNavigate } from "react-router-dom";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { tokenRows, tokenWarning } from "@/services/gno/tokenInfo";

export default function TokenCard({ token, sameName }) {
  const navigate = useNavigate();
  const warning = tokenWarning(token, sameName);
  return (
    <Card className="space-y-4 p-5">
      <div>
        <p className="text-xs text-muted">Token</p>
        <h2 className="break-words text-xl font-semibold">{token.symbol} <span className="text-sm font-normal text-muted">{token.name}</span></h2>
      </div>
      <dl className="space-y-2 rounded-xl bg-surface p-3 text-sm">
        {tokenRows(token).map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted">{label}</dt>
            <dd className="break-all text-right font-mono">{value}</dd>
          </div>
        ))}
      </dl>
      {warning && <p className="rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs">{warning}</p>}
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={() => navigate("/app/swap", { state: { from: "GNOT", to: token.key } })}>Buy</Button>
        <Button variant="secondary" onClick={() => navigate("/app/swap", { state: { from: token.key, to: "GNOT" } })}>Sell</Button>
      </div>
    </Card>
  );
}
