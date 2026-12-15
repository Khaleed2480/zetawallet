import { useState } from "react";
import { ImageOff } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ErrorNotice from "@/components/ui/ErrorNotice";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { readNft } from "@/services/gno/apps";
import { shortAddress } from "@/lib/format";

export default function NftCard({ network, path, initialId, address, canBuy, onId }) {
  const [text, setText] = useState(initialId ?? "");
  const [id, setId] = useState(initialId ?? "");
  const [broken, setBroken] = useState(false);
  const nft = useAsync(() => readNft(network, path, id), [network, path, id]);

  const show = (event) => {
    event.preventDefault();
    setBroken(false);
    setId(text.trim());
    onId(text.trim());
  };

  return (
    <Card className="space-y-4 p-5">
      <div>
        <p className="text-xs text-muted">NFT collection</p>
        <h2 className="break-words text-xl font-semibold">{nft.data?.collection ?? "Collection"} {id && <span className="font-mono text-muted">#{id}</span>}</h2>
      </div>
      <form onSubmit={show} className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} aria-label="NFT number" placeholder="NFT number" className="h-11 w-full min-w-0 rounded-xl border border-line bg-surface px-3 font-mono text-sm outline-none focus:border-accent" />
        <Button type="submit" variant="secondary" className="h-11" disabled={!text.trim()}>Show</Button>
      </form>
      {nft.loading && <Skeleton className="h-40" />}
      {nft.error && <ErrorNotice message="The network did not answer." onRetry={nft.reload} />}
      {nft.data && id && (nft.data.owner ? (
        <>
          {nft.data.image && !broken ? (
            <img src={nft.data.image} alt={`NFT ${id}`} referrerPolicy="no-referrer" onError={() => setBroken(true)} className="max-h-72 w-full rounded-xl bg-surface object-contain" />
          ) : (
            <p className="flex items-center justify-center gap-2 rounded-xl bg-surface p-6 text-xs text-muted"><ImageOff size={16} /> No picture could be shown</p>
          )}
          <p className="text-sm text-muted">Owner <span className="font-mono text-ink">{nft.data.owner === address ? "You" : shortAddress(nft.data.owner)}</span></p>
          {canBuy && <p className="text-xs text-muted">To buy it, open <strong className="text-ink">Buy</strong> below and enter the price the seller asks.</p>}
        </>
      ) : (
        <p className="text-sm text-muted">There is no NFT with that number here.</p>
      ))}
    </Card>
  );
}
