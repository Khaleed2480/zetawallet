import { getTransactions } from "./transactions";

// Failed transactions this account paid for. A failure can still cost a fee.
export async function getAlerts(network, address) {
  const history = await getTransactions(network, address);
  return history
    .filter((tx) => tx.status === "failed" && tx.type !== "receive")
    .map((tx) => ({
      id: tx.hash,
      level: "review",
      title: `Failed: ${tx.title}`,
      detail: `${tx.time}. It did not go through, and a fee of ${tx.fee} was offered.`,
      action: { label: "View transactions", to: "/app/transactions" },
    }));
}
