import { MsgAddPackage, MsgCall, MsgCreateSession, MsgRevokeSession, MsgRun, MsgSend } from "@gnolang/gno-js-client";

// Plain message shapes, shared by the app and by connected sites.
export const sendMessage = (from, to, ugnot) => ({
  type: "/bank.MsgSend",
  value: { from_address: from, to_address: to, amount: `${ugnot}ugnot` },
});

export const callMessage = (caller, pkgPath, func, args = [], send = "") => ({
  type: "/vm.m_call",
  value: { caller, send, pkg_path: pkgPath, func, args: args.map(String), max_deposit: "" },
});

// Calls a token. Factory tokens live in one realm and take the symbol first.
export function tokenCall(caller, key, func, args) {
  const dot = key.lastIndexOf(".");
  const path = key.slice(0, dot);
  const shared = path.endsWith("/grc20factory");
  return callMessage(caller, path, func, shared ? [key.slice(dot + 1), ...args] : args);
}

export const publishMessage = (creator, name, path, files) => ({
  type: "/vm.m_addpkg",
  value: { creator, package: { name, path, files }, send: "", max_deposit: "" },
});

const text = (value) => {
  if (value == null) return "";
  if (typeof value !== "string") throw new Error("INVALID_MESSAGE");
  return value;
};

const filesOf = (pkg) => {
  if (!pkg || !Array.isArray(pkg.files) || pkg.files.length === 0) throw new Error("INVALID_MESSAGE");
  return {
    name: text(pkg.name),
    path: text(pkg.path),
    files: pkg.files.map((f) => ({ name: text(f?.name), body: text(f?.body) })),
  };
};

// Rebuilds a message from known fields only, and checks that this account is the signer.
export function normalizeMessage(message, address) {
  const value = message?.value ?? {};
  const signer = value.from_address ?? value.caller ?? value.creator;
  if (signer !== address) throw new Error("WRONG_SIGNER");

  switch (message.type) {
    case "/bank.MsgSend":
      return { type: message.type, value: { from_address: address, to_address: text(value.to_address), amount: text(value.amount) } };
    case "/vm.m_call":
      if (value.args != null && !Array.isArray(value.args)) throw new Error("INVALID_MESSAGE");
      return {
        type: message.type,
        value: {
          caller: address,
          send: text(value.send),
          pkg_path: text(value.pkg_path),
          func: text(value.func),
          args: (value.args ?? []).map(text),
          max_deposit: text(value.max_deposit),
        },
      };
    case "/vm.m_addpkg":
      return {
        type: message.type,
        value: { creator: address, package: filesOf(value.package), send: text(value.send), max_deposit: text(value.max_deposit ?? value.deposit) },
      };
    case "/vm.m_run":
      return {
        type: message.type,
        value: { caller: address, send: text(value.send), package: filesOf(value.package), max_deposit: text(value.max_deposit) },
      };
    default:
      throw new Error("UNSUPPORTED_MESSAGE");
  }
}

// Connected sites can never ask for the last two. normalizeMessage refuses them.
const encoders = {
  "/bank.MsgSend": MsgSend,
  "/vm.m_call": MsgCall,
  "/vm.m_addpkg": MsgAddPackage,
  "/vm.m_run": MsgRun,
  "/auth.m_create_session": MsgCreateSession,
  "/auth.m_revoke_session": MsgRevokeSession,
};

export const encodeMessage = ({ type, value }) => ({
  type_url: type,
  value: encoders[type].encode(encoders[type].fromPartial(value)).finish(),
});
