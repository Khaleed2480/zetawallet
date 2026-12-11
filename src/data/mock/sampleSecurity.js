// SAMPLE DATA ONLY. Shown only when the user chooses "Preview with sample data".
export const sampleApprovals = [
  {
    id: "ap1", token: "USDC", tokenContract: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    spender: "0x89b4c910a2d88f104e2390b1d4567e8f9a0b12f12a", spenderName: "Unverified yield router",
    verified: false, amount: null, unlimited: true, grantedAt: "4 hours ago", lastUsed: "Never", network: "Ethereum",
    risk: { level: "high", note: "This contract can spend all of your USDC, and its source code is not verified. Consider revoking it or replacing it with an exact-amount approval." },
  },
  {
    id: "ap2", token: "USDC", tokenContract: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    spender: "0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD", spenderName: "Uniswap Universal Router",
    verified: true, amount: "2,000 USDC", unlimited: false, grantedAt: "12 days ago", lastUsed: "14 mins ago", network: "Ethereum",
    risk: { level: "low", note: "No issues detected. The allowance is capped at 2,000 USDC and the contract has verified source code." },
  },
  {
    id: "ap3", token: "WBTC", tokenContract: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599",
    spender: "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2", spenderName: "Aave V3 Pool",
    verified: true, amount: null, unlimited: true, grantedAt: "41 days ago", lastUsed: "28 days ago", network: "Ethereum",
    risk: { level: "review", note: "Review advised. The contract is verified, but the allowance is unlimited and has not been used for 28 days. Consider tightening or revoking it." },
  },
];

export const sampleAlerts = [
  {
    id: "sa1", level: "high", title: "Unlimited USDC allowance on an unverified contract",
    detail: "0x89b4…12a can spend all of your USDC, and its source code is not verified.",
    action: { label: "Review allowance", to: "/app/approvals" },
  },
  {
    id: "sa2", level: "review", title: "Dormant unlimited WBTC permission on Aave V3",
    detail: "Unused for 28 days. Reducing unlimited allowances lowers your exposure.",
    action: { label: "Review allowance", to: "/app/approvals" },
  },
  {
    id: "sa3", level: "low", title: "Network check complete",
    detail: "No issues detected on the network your wallet is using.",
    action: { label: "View transactions", to: "/app/transactions" },
  },
];

export const sampleActivity = [
  { id: "sc1", text: "Blocked a signature request from an unverified lookalike site", time: "5 days ago" },
  { id: "sc2", text: "Flagged an unlimited USDC approval", time: "4 hours ago" },
  { id: "sc3", text: "Reviewed a Uniswap swap with a capped allowance", time: "14 mins ago" },
];