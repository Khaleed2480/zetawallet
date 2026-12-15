import { parseLink } from "../gno/links.js";

// Answers a pasted link, path or address the way a trading bot would: name first, then facts, then buttons.
export async function answerPaste(message, { network, lookup }) {
  const link = parseLink(message);
  if (!link || link.kind === "address") return null;
  if (link.network && link.network !== network.id) {
    return { text: "That link is for the other Gno.land network. Open it and I will offer to switch.", actions: [{ type: "OPEN_APP", label: "Open it", link: message.trim() }] };
  }

  const { findTokens, readToken, tokenRows, tokenWarning } = await import("../gno/tokenInfo.js");
  const tokens = link.call || link.id ? [] : await findTokens(network, link);
  if (tokens.length === 1) {
    const [token, same] = await Promise.all([readToken(network, tokens[0]), findTokens(network, { symbol: tokens[0].symbol })]);
    const warning = tokenWarning(token, same.length);
    return {
      text: `This is **${token.symbol}**, ${token.name}.${warning ? ` ${warning}` : ""}\n\nTo buy it, type **Buy it with 1 GNOT**, with any amount.`,
      card: { title: `${token.symbol} on ${network.name}`, rows: tokenRows(token) },
      actions: [
        { type: "OPEN_SWAP", label: `Buy ${token.symbol}`, from: "GNOT", to: token.key },
        { type: "OPEN_APP", label: "See details", link: token.key },
      ],
      token: { key: token.key, symbol: token.symbol },
    };
  }

  const reply = await lookup(link.path);
  return {
    ...reply,
    actions: [{ type: "OPEN_APP", label: link.call ? `Open ${link.call.func}` : "Open this app", link: message.trim() }, ...(reply.actions ?? [])],
  };
}
