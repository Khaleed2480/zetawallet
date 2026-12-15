// Carries messages between a website and the wallet. It adds no authority of its own.
(() => {
  const waiting = new Map();
  const toPage = (message) => window.postMessage({ ...message, target: "zetora-page" }, window.location.origin);

  window.addEventListener("message", async (event) => {
    const data = event.data;
    if (event.source !== window || data?.target !== "zetora-content" || typeof data.method !== "string") return;
    const answer = (response) => toPage({ id: data.id, response });
    try {
      const result = await chrome.runtime.sendMessage({ kind: "zetora-request", method: data.method, params: data.params });
      if (result?.pending) waiting.set(result.pending, answer);
      else answer(result.response);
    } catch {
      answer({ code: 9000, status: "failure", type: "UNEXPECTED_ERROR", message: "The wallet did not answer. Reload the page.", data: {} });
    }
  });

  chrome.runtime.onMessage.addListener(async (message) => {
    if (message?.kind === "zetora-result") {
      waiting.get(message.id)?.(message.response);
      waiting.delete(message.id);
    }
    if (message?.kind === "zetora-events") {
      const account = await chrome.runtime.sendMessage({ kind: "zetora-connected" }).catch(() => null);
      if (!account) return;
      for (const name of message.events) toPage({ event: name, value: name === "changedAccount" ? account.address : account.chainId });
    }
  });
})();
