const KEY = "zeta-theme";
const listeners = new Set();

function read() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* storage unavailable */
  }
  return "light";
}

let current = read();

function apply(theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

apply(current); // runs as soon as the app starts

export const getTheme = () => current;

export function setTheme(theme) {
  current = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage unavailable */
  }
  apply(theme);
  listeners.forEach((l) => l());
}

export function subscribeTheme(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}