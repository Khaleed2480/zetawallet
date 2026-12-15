import { evaluate, getProvider, quote } from "./rpc.js";
import { callMessage } from "./messages.js";
import { toUnits } from "./units.js";

const SIMPLE = /^(string|bool|u?int(8|16|32|64)?|float(32|64)|(\.uverse\.)?address)$/;
const isRealm = (type) => /IsUserCall|\.uverse\.realm/.test(type);
const simpleName = (type) => type.replace(".uverse.", "");

// Splits an app's functions into buttons that change something and those that need a developer tool.
export function readFunctions(signatures) {
  const actions = [];
  let hidden = 0;
  for (const { FuncName: name, Params } of signatures ?? []) {
    const params = Params ?? [];
    if (!params.length || !isRealm(params[0].Type)) continue;
    const inputs = params.slice(1).map((p) => ({ name: p.Name, type: simpleName(p.Type) }));
    if (inputs.every((p) => SIMPLE.test(p.type))) actions.push({ name, inputs });
    else hidden += 1;
  }
  return { actions, hidden };
}

// Says what an app is from the standard functions it offers.
export function kindOf(signatures) {
  const names = new Set((signatures ?? []).map((f) => f.FuncName));
  if (names.has("OwnerOf") && names.has("TokenURI")) return "nft";
  if (names.has("BalanceOf") && names.has("Transfer") && names.has("TotalSupply")) return "token";
  return "app";
}

export async function readApp(network, path) {
  const provider = await getProvider(network);
  const signatures = await provider.getFunctionSignatures(path);
  return { path, kind: kindOf(signatures), names: signatures.map((f) => f.FuncName), ...readFunctions(signatures) };
}

// The problem with one typed value, or null when the app can read it.
export function inputProblem({ type }, text) {
  if (/int/.test(type)) return /^-?\d+$/.test(text) && !(type[0] === "u" && text[0] === "-") ? null : "Enter a whole number.";
  if (/float/.test(type)) return /^-?\d+(\.\d+)?$/.test(text) ? null : "Enter a number.";
  if (type === "bool") return text === "true" || text === "false" ? null : "Choose yes or no.";
  if (type === "address") return /^g1[a-z0-9]{38}$/.test(text) ? null : "Enter a g1 address.";
  return null;
}

// Builds one call. gnot is the amount the user attaches, as typed.
export function appCall(address, path, action, values, gnot) {
  const units = gnot?.trim() ? toUnits(gnot) : 0n;
  if (units === null) return null;
  return callMessage(address, path, action.name, action.inputs.map((p) => values[p.name] ?? ""), units > 0n ? `${units}ugnot` : "");
}

const orNull = (promise) => promise.then(([value]) => value || null, () => null);

// Only plain web images are shown. Anything else is left out.
export function imageFrom(uri) {
  const text = String(uri ?? "");
  if (/^data:image\/(png|jpe?g|gif|webp|svg\+xml)[;,]/i.test(text)) return text;
  if (text.startsWith("ipfs://")) return `https://ipfs.io/ipfs/${text.slice(7)}`;
  return /^https:\/\/[^\s"']+$/.test(text) ? text : null;
}

export async function readNft(network, path, id) {
  const [collection, symbol, owner, uri] = await Promise.all([
    orNull(evaluate(network, path, "Name()")),
    orNull(evaluate(network, path, "Symbol()")),
    id ? orNull(evaluate(network, path, `OwnerOf(${quote(id)})`)) : null,
    id ? orNull(evaluate(network, path, `TokenURI(${quote(id)})`)) : null,
  ]);
  return { collection, symbol, id, owner, image: imageFrom(uri) };
}
