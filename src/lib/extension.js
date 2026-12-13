export const isExtension = import.meta.env.MODE === "extension";

// In the extension: opens the dashboard in a new browser tab.
// On the web: goes to the normal route.
export function openDashboard(path = "/app") {
  if (isExtension && typeof chrome !== "undefined" && chrome.tabs) {
    chrome.tabs.create({ url: chrome.runtime.getURL("dashboard.html") + "#" + path });
  } else {
    window.location.assign(path);
  }
}

// Where to land after creating or unlocking a wallet.
// The side panel and the dashboard tab both show the full app, so it is always /app.
export function homeRoute() {
  return "/app";
}