import { REJECTIONS, respond, route, routeExecute } from "./protocol.js";

const STATE_KEY = "zetora-state";
const SITES_KEY = "zetora-sites";
const SESSION_KEY = "zetora-session";
const REQUEST_PREFIX = "zetora-request-";
const WALLET_ORIGIN = new URL(chrome.runtime.getURL("")).origin;

// Clicking the icon opens the side panel beside the page.
function enablePanel() {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);
}
chrome.runtime.onInstalled.addListener(enablePanel);
chrome.runtime.onStartup.addListener(enablePanel);
enablePanel();

async function load() {
  const local = await chrome.storage.local.get([STATE_KEY, SITES_KEY]);
  const { [SESSION_KEY]: session } = await chrome.storage.session.get(SESSION_KEY);
  return { state: local[STATE_KEY] ?? null, sites: local[SITES_KEY] ?? {}, locked: !session || session.expires < Date.now() };
}

async function openRequests() {
  const all = await chrome.storage.session.get(null);
  return Object.entries(all).filter(([key]) => key.startsWith(REQUEST_PREFIX)).map(([, request]) => request);
}

async function readAccount(state) {
  const body = { jsonrpc: "2.0", id: 1, method: "abci_query", params: { path: `auth/accounts/${state.address}`, data: "", height: "0", prove: false } };
  const res = await fetch(state.rpc, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = (await res.json()).result.response.ResponseBase.Data;
  const account = data ? JSON.parse(atob(data))?.BaseAccount : null;
  const publicKey = account?.public_key ?? (state.publicKey ? { "@type": "/tm.PubKeySecp256k1", value: state.publicKey } : null);
  return respond("GET_ACCOUNT", {
    accountNumber: account?.account_number ?? "0",
    address: state.address,
    coins: account?.coins ?? "",
    chainId: state.chainId,
    sequence: account?.sequence ?? "0",
    status: account ? "ACTIVE" : "IN_ACTIVE",
    publicKey,
  });
}

// Site requests are handled one at a time, so two can never slip past the open request check.
let turn = Promise.resolve();
const inTurn = (task) => {
  const run = turn.then(task);
  turn = run.catch(() => {});
  return run;
};

async function handleSite({ method, params }, sender) {
  const origin = sender.origin;
  const context = await load();
  const result = route({ ...context, method, params, origin });
  if (result.answer) return { response: result.answer };
  if (result.lookup) return { response: await readAccount(context.state) };

  return openWindow(result, sender);
}

async function handleExecute({ call }, sender) {
  const { state } = await load();
  const result = routeExecute({ call, origin: sender.origin, state });
  return result ? openWindow(result, sender) : null;
}

async function openWindow(result, sender) {
  const origin = sender.origin;
  if ((await openRequests()).some((r) => r.origin === origin)) return { response: respond("UNRESOLVED_TRANSACTION_EXISTS") };
  const id = crypto.randomUUID();
  const key = REQUEST_PREFIX + id;
  const request = { id, origin, tabId: sender.tab.id, kind: result.ask, payload: result.payload };
  await chrome.storage.session.set({ [key]: request });
  const popup = await chrome.windows.create({ url: `dashboard.html#/request/${id}`, type: "popup", width: 440, height: 720 });
  await chrome.storage.session.set({ [key]: { ...request, windowId: popup.id } });
  return { pending: id };
}

async function finish(request, response) {
  await chrome.storage.session.remove(REQUEST_PREFIX + request.id);
  await chrome.tabs.sendMessage(request.tabId, { kind: "zetora-result", id: request.id, response }).catch(() => {});
}

async function resolve({ id, outcome }) {
  const request = (await openRequests()).find((r) => r.id === id);
  if (!request) return;
  if (request.kind === "connect" && outcome.type === "CONNECTION_SUCCESS") {
    const { state, sites } = await load();
    if (!state?.address) return finish(request, respond("NO_ACCOUNT"));
    await chrome.storage.local.set({ [SITES_KEY]: { ...sites, [request.origin]: { address: state.address, since: Date.now() } } });
  }
  await finish(request, respond(outcome.type, outcome.data, outcome.message));
}

async function markSending({ id }) {
  const request = (await openRequests()).find((r) => r.id === id);
  if (request) await chrome.storage.session.set({ [REQUEST_PREFIX + id]: { ...request, sending: true } });
}

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  const fromWallet = sender.id === chrome.runtime.id && sender.origin === WALLET_ORIGIN;
  const handlers = {
    "zetora-request": () => (fromWallet || !sender.tab ? null : inTurn(() => handleSite(message, sender))),
    "zetora-execute": () => (fromWallet || !sender.tab ? null : inTurn(() => handleExecute(message, sender))),
    "zetora-connected": async () => {
      const { state, sites } = await load();
      const connected = !!state?.address && sites[sender.origin]?.address === state.address;
      return connected ? { address: state.address, chainId: state.chainId } : null;
    },
    "zetora-resolve": () => (fromWallet ? inTurn(() => resolve(message)) : null),
    "zetora-sending": () => (fromWallet ? inTurn(() => markSending(message)) : null),
  };
  const handler = handlers[message?.kind];
  if (!handler) return false;
  Promise.resolve(handler()).then(
    (value) => reply(value ?? null),
    () => reply({ response: respond("UNEXPECTED_ERROR") })
  );
  return true;
});

// Closing the window counts as a rejection, unless signing had already started.
chrome.windows.onRemoved.addListener((windowId) =>
  inTurn(async () => {
    for (const request of (await openRequests()).filter((r) => r.windowId === windowId)) {
      await finish(
        request,
        request.sending
          ? respond("UNEXPECTED_ERROR", {}, "The window closed while sending. Check the chain before trying again.")
          : respond(REJECTIONS[request.kind])
      );
    }
  })
);

// Tells open sites when the account or network changed. Only connected sites learn the details.
chrome.storage.onChanged.addListener(async (changes, area) => {
  const change = area === "local" && changes[STATE_KEY];
  if (!change) return;
  const { oldValue: before, newValue: after } = change;
  const events = [];
  if (before?.address !== after?.address) events.push("changedAccount");
  if (before?.chainId !== after?.chainId) events.push("changedNetwork");
  if (!events.length) return;
  for (const tab of await chrome.tabs.query({})) {
    chrome.tabs.sendMessage(tab.id, { kind: "zetora-events", events }).catch(() => {});
  }
});
