import { useCallback, useEffect, useState } from "react";
import { useWallet } from "./useWallet";
import { getApprovals } from "@/services/gno/approvals";

const start = { data: null, checking: true, error: null };

// Recent permissions show first. checking stays true while older blocks are still being read.
export function useApprovals() {
  const { address, network } = useWallet();
  const [state, setState] = useState(start);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!address) return setState({ data: [], checking: false, error: null });
    let current = true;
    const show = (data, checking) => current && setState({ data, checking, error: null });
    setState(start);
    getApprovals(network, address, (recent) => show(recent, true))
      .then((all) => show(all, false))
      .catch((error) => current && setState((s) => ({ data: s.data, checking: false, error })));
    return () => {
      current = false;
    };
  }, [address, network, tick]);

  return { ...state, loading: state.checking && !state.data, reload: useCallback(() => setTick((t) => t + 1), []) };
}
