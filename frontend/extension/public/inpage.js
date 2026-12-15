// Gives websites the same interface as the Adena wallet, so existing Gno.land sites work unchanged.
(() => {
  let next = 0;
  const waiting = new Map();
  const listeners = { changedAccount: [], changedNetwork: [] };

  window.addEventListener("message", (event) => {
    const data = event.data;
    if (event.source !== window || data?.target !== "zetora-page") return;
    if (data.event) {
      for (const listener of listeners[data.event] ?? []) listener(data.value);
      return;
    }
    waiting.get(data.id)?.(data.response);
    waiting.delete(data.id);
  });

  const call = (method) => (...params) =>
    new Promise((resolve) => {
      const id = (next += 1);
      waiting.set(id, resolve);
      window.postMessage({ target: "zetora-content", id, method, params: JSON.parse(JSON.stringify(params)) }, window.location.origin);
    });

  const provider = Object.freeze({
    isZetora: true,
    version: "0.2.0",
    AddEstablish: call("AddEstablish"),
    GetAccount: call("GetAccount"),
    GetNetwork: call("GetNetwork"),
    SwitchNetwork: call("SwitchNetwork"),
    AddNetwork: call("AddNetwork"),
    DoContract: call("DoContract"),
    Sign: call("Sign"),
    SignTx: call("SignTx"),
    SignArbitrary: call("SignArbitrary"),
    On: (name, listener) => {
      if (!listeners[name] || typeof listener !== "function") return false;
      listeners[name].push(listener);
      return true;
    },
  });

  Object.defineProperty(window, "zetora", { value: provider });
  // Adena stays in charge when it is installed too.
  if (!window.adena) window.adena = provider;
})();
