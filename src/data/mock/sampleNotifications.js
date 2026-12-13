// SAMPLE DATA ONLY. Shown only when the user chooses "Preview with sample data".
export const sampleNotifications = [
  { id: "n1", kind: "success", title: "Transaction confirmed", detail: "Your swap of 0.50 ETH for USDC was confirmed.", time: "14 mins ago", read: false, link: "/app/transactions" },
  { id: "n2", kind: "pending", title: "Transaction pending", detail: "An approval is waiting for network confirmation.", time: "4 hours ago", read: false, link: "/app/transactions" },
  { id: "n3", kind: "alert", title: "Unlimited allowance found", detail: "A contract can spend all of your USDC. Review advised.", time: "4 hours ago", read: false, link: "/app/approvals" },
  { id: "n4", kind: "failed", title: "Transaction failed", detail: "A transfer of 1,200 USDC did not go through. A fee may still apply.", time: "3 days ago", read: true, link: "/app/transactions" },
  { id: "n5", kind: "ai", title: "AI observation", detail: "You have an unused unlimited WBTC permission. Consider tightening it.", time: "2 days ago", read: true, link: "/app/security" },
  { id: "n6", kind: "network", title: "Network update", detail: "Your wallet switched to a network Zetora Wallet may not fully support.", time: "5 days ago", read: true },
];
