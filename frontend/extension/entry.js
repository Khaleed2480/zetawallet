// Opens the wallet itself, not the public homepage, then starts the normal app.
if (!window.location.hash) window.location.hash = "#/app";

import("../src/main.jsx");
