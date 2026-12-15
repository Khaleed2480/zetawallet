import { GnoJSONRPCProvider } from "@gnolang/gno-js-client";

const providers = new Map();

// One shared connection per network. A failed connection is not remembered.
export function getProvider(network) {
  if (!providers.has(network.id)) {
    const connecting = GnoJSONRPCProvider.create(network.rpc);
    connecting.catch(() => providers.delete(network.id));
    providers.set(network.id, connecting);
  }
  return providers.get(network.id);
}

export async function getGnotBalance(network, address) {
  const provider = await getProvider(network);
  return BigInt(await provider.getBalance(address, "ugnot"));
}

// Turns an evaluation result such as ("5" string) into a list of plain values.
export function parseEval(text) {
  const values = [];
  const pattern = /^\((?:"((?:[^"\\]|\\.)*)"|(\S*)) [^\n]*\)$/gm;
  for (const match of String(text).matchAll(pattern)) {
    values.push(match[1] !== undefined ? JSON.parse(`"${match[1]}"`) : match[2]);
  }
  return values;
}

export async function evaluate(network, pkgPath, expression) {
  const provider = await getProvider(network);
  return parseEval(await provider.evaluateExpression(pkgPath, expression));
}

// Quotes a value for use inside a Gno expression.
export const quote = (value) => JSON.stringify(String(value));

// Returns deployment details, or null when nothing is published at the path.
export async function getPackageMeta(network, pkgPath) {
  const provider = await getProvider(network);
  try {
    const meta = await provider.getPackageMeta(pkgPath);
    return meta?.status === "absent" ? null : meta;
  } catch (error) {
    if (/InvalidPkgPath|InvalidPackage|not available|not found/i.test(`${error?.message} ${error?.log}`)) return null;
    throw error;
  }
}
