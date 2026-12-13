import { useCallback, useEffect, useState } from "react";
import { clearApiCache } from "@/services/api/client";

export function useAsync(fn, deps, enabled = true) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);

  // "Try again" clears remembered failures first, so it really asks the server.
  const reload = useCallback(() => {
    clearApiCache();
    setTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn()
      .then((data) => !cancelled && setState({ data, loading: false, error: null }))
      .catch((error) => !cancelled && setState({ data: null, loading: false, error }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, tick]);

  return { ...state, loading: state.loading || !enabled, reload };
}