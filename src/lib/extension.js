export const isExtension = import.meta.env.MODE === "extension";

// In the extension: opens dashboard.html in a new tab. On the web: goes to the normal route.
export function openDashboard(path = "/app") {
  if (isExtension && typeof chrome !== "undefined" && chrome.tabs) {
    chrome.tabs.create({ url: chrome.runtime.getURL("dashboard.html") + "#" + path });
  } else {
    window.location.assign(path);
  }
}

// Where to land after creating or unlocking, depending on which surface we are in.
export function homeRoute() {
  if (!isExtension) return "/app";
  const p = window.location.pathname;
  if (p.includes("sidepanel")) return "/sidepanel";
  if (p.includes("dashboard")) return "/app";
  return "/popup";
}