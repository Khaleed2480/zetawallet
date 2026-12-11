// DEMO DATA ONLY
export const alerts = [
  {
    id: "a1",
    level: "high",
    title: "Unlimited USDC allowance on an unverified contract",
    detail: "0x89b4…f12a can spend all of your USDC, and its source code is not verified.",
    action: { label: "Review allowance", to: "/app/approvals" },
  },
  {
    id: "a2",
    level: "review",
    title: "Dormant unlimited WBTC permission on Aave V3",
    detail: "Unused for 28 days. Reducing unlimited allowances lowers your exposure.",
    action: { label: "Review allowance", to: "/app/approvals" },
  },
];