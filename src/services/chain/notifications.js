import { getAlerts } from "./security";

export async function getNotifications(network, address) {
  const alerts = await getAlerts(network, address);
  return alerts.map((a) => ({ id: a.id, kind: "failed", title: a.title, detail: a.detail, time: "", read: false, link: a.action.to }));
}
