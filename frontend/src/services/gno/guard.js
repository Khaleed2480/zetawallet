import { evaluate, getPackageMeta, quote } from "./rpc.js";
import { callMessage, publishMessage } from "./messages.js";
import guardMod from "../../../../contracts/guard/gnomod.toml?raw";
import guardSource from "../../../../contracts/guard/guard.gno?raw";
import renderSource from "../../../../contracts/guard/render.gno?raw";

const PLACEHOLDER = "gno.land/r/zetora/guard";

export const guardPathFor = (address) => `gno.land/r/${address}/zetora/guard`;

// The same sources that live in contracts/guard, published under the signer's own namespace.
export function publishGuardMessage(address) {
  const path = guardPathFor(address);
  return publishMessage(address, "guard", path, [
    { name: "gnomod.toml", body: guardMod.replace(PLACEHOLDER, path) },
    { name: "guard.gno", body: guardSource },
    { name: "render.gno", body: renderSource },
  ]);
}

// A published contract never goes away, so a live one is checked once.
const live = new Set();

export async function findGuard(network, address) {
  const path = network.guard || (address ? guardPathFor(address) : null);
  if (!path || live.has(path + network.id)) return path;
  if ((await getPackageMeta(network, path))?.status !== "live") return null;
  live.add(path + network.id);
  return path;
}

export async function getNotes(network, guard, target) {
  const [value] = await evaluate(network, guard, `Status(${quote(target)})`);
  const [warnings, vouches] = String(value).split(",").map(Number);
  return { warnings, vouches };
}

// The limits an owner stored on chain, or null when they have none.
export async function getRules(network, guard, owner) {
  const [value] = await evaluate(network, guard, `RulesOf(${quote(owner)})`);
  if (!value) return null;
  const [maxSend, blockWarned] = value.split(",");
  return { maxSend: BigInt(maxSend), blockWarned: blockWarned === "true" };
}

export const noteMessage = (address, guard, kind, target, reason) =>
  kind === "withdraw"
    ? callMessage(address, guard, "Withdraw", [target])
    : callMessage(address, guard, kind === "warn" ? "Warn" : "Vouch", [target, reason]);

export const rulesMessage = (address, guard, maxSend, blockWarned) =>
  callMessage(address, guard, "SetRules", [maxSend, blockWarned]);
