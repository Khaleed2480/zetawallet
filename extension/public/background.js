// Clicking the ZetaWallet icon opens the full dashboard in a browser tab.
// The side panel stays available from Chrome's side-panel menu.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {});

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL("dashboard.html") + "#/app" });
});