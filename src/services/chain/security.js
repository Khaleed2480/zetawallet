// Failed transactions this account paid for. A failure can still cost a fee.
export const alertsFrom = (history) =>
  history
    .filter((tx) => tx.status === "failed" && tx.type !== "receive")
    .map((tx) => ({
      id: tx.hash,
      level: "review",
      title: `Failed: ${tx.title}`,
      detail: `${tx.time}. It did not go through, and a fee of ${tx.fee} was offered.`,
      action: { label: "View transactions", to: "/app/transactions" },
    }));
