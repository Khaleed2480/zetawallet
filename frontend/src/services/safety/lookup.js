import { getNotes } from "../gno/guard.js";
import { getPackageMeta, getProvider } from "../gno/rpc.js";

const DAY = 86_400_000;

// Public facts about an app or address: who published it, when, and what people say.
export async function lookupTarget(network, guard, target) {
  const isApp = target.startsWith("gno.land/");
  const [meta, notes] = await Promise.all([
    isApp ? getPackageMeta(network, target) : null,
    guard ? getNotes(network, guard, target).catch(() => null) : null,
  ]);
  let ageDays = null;
  if (meta?.height) {
    const provider = await getProvider(network);
    const block = await provider.getBlock(Number(meta.height)).catch(() => null);
    const time = Date.parse(block?.block?.header?.time);
    if (!Number.isNaN(time)) ageDays = Math.floor((Date.now() - time) / DAY);
  }
  const exists = !isApp || !!meta;
  // Without Guard nobody could rate it, which is not the same as a warning.
  const settled = ageDays !== null && ageDays >= 7;
  const level = exists && !guard && isApp && settled ? "unrated" : !exists || notes?.warnings > (notes?.vouches ?? 0) ? "high" : ageDays === null || ageDays < 7 || notes?.warnings > 0 || !notes ? "review" : "low";
  return { target, isApp, exists, creator: meta?.creator ?? null, live: meta ? meta.status === "live" : null, ageDays, notes, level };
}
