// Understands anything a user may paste: app links, action links, token paths and addresses.
import { isValidAddress } from "../../lib/address.js";
import { networks } from "./networks.js";

const PATH = /gno\.land\/r\/[a-z0-9_-]+(?:\/[a-z0-9_-]+)*/;
const HOSTS = new Map(networks.map((n) => [new URL(n.gnoweb).host, n.id]));

const decode = (text) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

// Reads the part after $help, where every field is already written as key=value.
function readCall(text) {
  const call = { func: "", send: "", args: {} };
  for (const part of text.split("&")) {
    const at = part.indexOf("=");
    if (at < 1) continue;
    const [key, value] = [part.slice(0, at), decode(part.slice(at + 1).replace(/\+/g, " "))];
    if (key === "func") call.func = value;
    else if (key === ".send" || key === "send") call.send = value;
    else if (!key.startsWith(".")) call.args[key] = value;
  }
  return call.func ? call : null;
}

// Returns null when the text is not a link, a path or an address on its own.
export function parseLink(input) {
  const text = String(input ?? "").trim();
  if (!text || /\s/.test(text)) return null;
  if (isValidAddress(text)) return { kind: "address", address: text };

  let network = null;
  let rest = text;
  if (/^https?:\/\//i.test(text)) {
    let url;
    try {
      url = new URL(text);
    } catch {
      return null;
    }
    network = HOSTS.get(url.host) ?? null;
    if (network) rest = `gno.land${url.pathname}${url.search}`;
    else if (/(^|\.)(gnoswap\.io|gnoscan\.io)$/.test(url.host)) rest = decode(text).slice(decode(text).indexOf("gno.land/r/"));
    else return null;
  }

  const match = PATH.exec(rest);
  if (!match || match.index !== 0) return null;
  const path = match[0];
  const after = rest.slice(path.length);

  const help = after.indexOf("$help");
  if (help >= 0) {
    const call = readCall(after.slice(help + 5).replace(/^[&?]/, ""));
    return { kind: "app", path, network, call };
  }
  const symbol = /^\.([A-Za-z][\w-]*)/.exec(after)?.[1];
  if (symbol) return { kind: "token", path, symbol, key: `${path}.${symbol}`, network };
  const id = /^(?:[:#/]|[?&](?:tid|id|tokenId)=)(?:nft\/|token\/)?([\w.-]+)/i.exec(after)?.[1] ?? null;
  return { kind: "app", path, network, call: null, id };
}
