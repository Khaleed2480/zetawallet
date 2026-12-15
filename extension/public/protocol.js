// The answers Gno.land sites expect, in the format the Adena wallet made common.
const CODES = {
  CONNECTION_SUCCESS: [0, "Connected."],
  TRANSACTION_SUCCESS: [0, "Transaction confirmed."],
  GET_ACCOUNT: [0, "Account information."],
  GET_NETWORK: [0, "Network information."],
  SWITCH_NETWORK_SUCCESS: [0, "Network switched."],
  NOT_CONNECTED: [1000, "This site is not connected to the wallet."],
  UNRESOLVED_TRANSACTION_EXISTS: [1001, "Another request from this site is still open."],
  INVALID_FORMAT: [1002, "The request is not valid."],
  WALLET_LOCKED: [2000, "The wallet is locked."],
  NO_ACCOUNT: [3002, "There is no account in the wallet."],
  CONNECTION_REJECTED: [4000, "The user rejected the connection."],
  TRANSACTION_REJECTED: [4000, "The user rejected the transaction."],
  SWITCH_NETWORK_REJECTED: [4000, "The user rejected the network switch."],
  ALREADY_CONNECTED: [4001, "This site is already connected."],
  TRANSACTION_FAILED: [4001, "The transaction failed."],
  UNADDED_NETWORK: [4001, "The wallet does not support this network."],
  UNSUPPORTED_TYPE: [4005, "The wallet does not support this request."],
  UNEXPECTED_ERROR: [9000, "Something went wrong."],
};

export function respond(type, data = {}, message) {
  const [code, text] = CODES[type] ?? CODES.UNEXPECTED_ERROR;
  return { code, status: code === 0 ? "success" : "failure", type, message: message ?? text, data };
}

export const REJECTIONS = {
  connect: "CONNECTION_REJECTED",
  transaction: "TRANSACTION_REJECTED",
  switch: "SWITCH_NETWORK_REJECTED",
};

const MAX_REQUEST = 1_000_000;

// Decides what to do with a site request. Returns an answer, a lookup, or a question for the user.
export function route({ method, params, state, sites, origin, locked }) {
  const connected = !!state?.address && sites[origin]?.address === state.address;
  const first = params?.[0];

  if (method === "AddEstablish") {
    if (connected) return { answer: respond("ALREADY_CONNECTED") };
    return { ask: "connect", payload: { name: String(first ?? "").slice(0, 60) } };
  }
  if (!state?.address) return { answer: respond("NO_ACCOUNT") };
  if (!connected) return { answer: respond("NOT_CONNECTED") };

  switch (method) {
    case "GetAccount":
      return locked ? { answer: respond("WALLET_LOCKED") } : { lookup: "account" };
    case "GetNetwork":
      return { answer: respond("GET_NETWORK", { chainId: state.chainId, networkId: state.chainId, networkName: state.name, addressPrefix: "g", rpcUrl: state.rpc, indexerUrl: state.indexer }) };
    case "SwitchNetwork":
      if (!state.known?.includes(first)) return { answer: respond("UNADDED_NETWORK") };
      if (first === state.chainId) return { answer: respond("SWITCH_NETWORK_SUCCESS", { chainId: first }) };
      return { ask: "switch", payload: { chainId: first } };
    case "DoContract": {
      const valid = Array.isArray(first?.messages) && first.messages.length > 0 && first.messages.length <= 20;
      if (!valid || JSON.stringify(first).length > MAX_REQUEST) return { answer: respond("INVALID_FORMAT") };
      const wanted = first.networkInfo?.chainId;
      if (wanted && wanted !== state.chainId) return { answer: respond("UNADDED_NETWORK", {}, "Switch the wallet to the network this site uses, then try again.") };
      const memo = typeof first.memo === "string" ? first.memo : "";
      return { ask: "transaction", payload: { messages: first.messages, memo, chainId: state.chainId } };
    }
    default:
      return { answer: respond("UNSUPPORTED_TYPE") };
  }
}
