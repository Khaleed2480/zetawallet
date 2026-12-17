export const learnTopics = [
  {
    id: "defi", title: "What is DeFi?", level: "Foundational", read: "2 min",
    summary: "Decentralized finance means services like swapping, lending and earning yield that run on smart contracts instead of a bank.",
    points: [
      "You keep custody of your assets, but you also carry the risk.",
      "Contracts can have bugs, so understand what you sign.",
      "Start small until you trust how an app works.",
    ],
  },
  {
    id: "blockchain", title: "Blockchain basics", level: "Foundational", read: "3 min",
    summary: "A blockchain is a shared record of transactions kept by many computers, so no single party controls it.",
    points: [
      "Transactions are grouped into blocks and added in order.",
      "Confirmed transactions are very hard to change or reverse.",
      "Your address is public, and your keys stay private.",
    ],
  },
  {
    id: "contracts", title: "Smart contracts", level: "Intermediate", read: "4 min",
    summary: "Smart contracts are programs on a blockchain that run exactly as written when called.",
    points: [
      "On Gno.land every app's source code is public, so anyone can read it.",
      "A contract can only do what its code allows, including harmful things.",
      "Read what a request asks for before you approve it.",
    ],
  },
  {
    id: "gas", title: "Gas fees", level: "Foundational", read: "3 min",
    summary: "Gas is the fee paid to the network for processing your transaction. It rises when the network is busy.",
    points: [
      "More complex transactions use more gas.",
      "Failed transactions can still cost gas, because the network did the work.",
      "On Gno.land you also leave a storage deposit when an app saves data for you.",
    ],
  },
  {
    id: "allowances", title: "Token allowances", level: "Security", read: "3 min",
    summary: "An approval lets a contract spend your tokens up to a limit. Approving does not move tokens by itself.",
    points: [
      "An unlimited allowance lets a contract spend all of that token until you revoke it.",
      "Prefer exact-amount approvals where the app allows it.",
      "Review and revoke unused allowances regularly.",
    ],
  },
  {
    id: "swapping", title: "Token swapping and slippage", level: "Foundational", read: "3 min",
    summary: "Decentralized exchanges swap tokens using liquidity pools. Slippage is how far the price can move before your swap is cancelled.",
    points: [
      "A low slippage setting protects you but can make swaps fail.",
      "Check the minimum amount you will receive before confirming.",
      "Be careful with tokens you do not recognise.",
    ],
  },
  {
    id: "pools", title: "Liquidity pools", level: "Intermediate", read: "4 min",
    summary: "Liquidity providers deposit token pairs into a pool and earn a share of trading fees.",
    points: [
      "When prices of the two tokens diverge, you can suffer impermanent loss compared with simply holding.",
      "Fee income has to outweigh that loss to come out ahead.",
      "Pools can also be hit by contract bugs.",
    ],
  },
  {
    id: "staking", title: "Staking", level: "Intermediate", read: "3 min",
    summary: "Staking locks tokens to help secure a network or protocol, usually in exchange for rewards.",
    points: [
      "Many networks have an unbonding period before you can withdraw.",
      "Check lock-up terms and any penalties before committing funds.",
      "Keep a small free balance to pay fees when you claim or unstake.",
    ],
  },
  {
    id: "security", title: "Wallet security", level: "Security", read: "4 min",
    summary: "Your wallet is only as safe as your habits. Nobody legitimate will ever ask for your seed phrase.",
    points: [
      "Never share your seed phrase or private key, including with an AI or support chat.",
      "Check the website address and contract before you sign anything.",
      "Use a separate wallet with small funds for trying new apps.",
    ],
  },
];
