// Sets the starting screen for each extension page, then boots the normal app.
const route = document.querySelector("script[data-route]")?.dataset.route ?? "/app";
const hash = window.location.hash;

// Ignore a leftover popup or old side-panel route and start on the main app.
if (!hash || hash.startsWith("#/popup") || hash.startsWith("#/sidepanel")) {
  window.location.hash = `#${route}`;
}

import("../main.jsx");