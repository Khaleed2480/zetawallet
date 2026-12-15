import { useMemo } from "react";
import { useAlerts } from "./useWalletData";

export function useNotifications() {
  const alerts = useAlerts();
  const data = useMemo(
    () => alerts.data?.map((a) => ({ id: a.id, title: a.title, detail: a.detail, read: false, link: a.action.to })) ?? null,
    [alerts.data]
  );
  return { ...alerts, data };
}
