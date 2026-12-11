// SAMPLE DATA ONLY. Illustrative paths and names. The Gno developer replaces these with real realms.
export const sampleNetwork = {
  name: "Gno.land testnet (sample)",
  rpc: "Set by the Gno developer",
  chainId: "Set by the Gno developer",
  status: "sample",
  latestBlock: "—",
};

export const sampleRealms = [
  {
    path: "gno.land/r/example/pool", name: "Sample liquidity pool",
    description: "Example of an AMM realm handling token swaps.",
    verified: true, functions: ["Swap", "AddLiquidity", "RemoveLiquidity"], calls24h: 0,
  },
  {
    path: "gno.land/r/example/staker", name: "Sample staking realm",
    description: "Example of a realm that locks tokens and distributes rewards.",
    verified: true, functions: ["Stake", "Unstake", "ClaimReward"], calls24h: 0,
  },
  {
    path: "gno.land/r/example/registry", name: "Sample name registry",
    description: "Example of a registry that maps names to addresses.",
    verified: false, functions: ["Register", "Resolve"], calls24h: 0,
  },
];

export const sampleGnoActivity = [
  { id: "g1", text: "MsgCall to gno.land/r/example/pool: Swap", time: "2 hours ago", status: "success" },
  { id: "g2", text: "MsgCall to gno.land/r/example/staker: Stake", time: "Yesterday", status: "success" },
];