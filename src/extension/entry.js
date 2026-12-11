// Sets the starting screen for each extension page, then boots the normal app.
const route = document.querySelector("script[data-route]")?.dataset.route ?? "/popup";
if (!window.location.hash) window.location.hash = `#${route}`;

import("../main.jsx");