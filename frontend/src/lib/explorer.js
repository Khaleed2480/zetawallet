// Public page of a transaction on Gnoscan. The chain id opens the right network.
export const txUrl = (hash, chainId) =>
  `https://gnoscan.io/transactions/details?${new URLSearchParams({ txhash: hash, chainId })}`;
