import { useCallback, useState } from "react";

const KEY = "zeta-settings";
const defaults = {
  interceptSignatures: true,
  flagUnlimited: true,
  txNotifications: true,
  securityNotifications: true,
  aiNotifications: false,
};

const load = () => {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return defaults;
  }
};

// Local preferences only. In the packaged extension this moves to chrome.storage.
export function useSettings() {
  const [settings, setSettings] = useState(load);

  const set = useCallback((key, value) => {
    setSettings((s) => {
      const next = { ...s, [key]: value };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  }, []);

  return [settings, set];
}