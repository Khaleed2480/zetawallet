// The Gno.land networks this wallet supports. A guard path is added after each deployment.
const env = import.meta.env ?? {};

export const networks = [
  {
    id: "onyx-1",
    name: "Onyx testnet",
    tag: "TEST",
    isMainnet: false,
    rpc: "https://rpc.onyx.testnets.gno.land:443",
    indexer: "https://indexer.onyx.testnets.gno.land/graphql/query",
    gnoweb: "https://onyx.testnets.gno.land",
    swapApi: "https://onyx.api.gnoswap.io",
    faucet: "https://faucet.gno.land",
    guard: env.VITE_GUARD_REALM_TESTNET || "gno.land/r/g17ua6tue6kglxxj95f3asrpm4e2ytwgq4f977xq/zetora/guard",
  },
  {
    id: "gnoland-1",
    name: "Gno.land mainnet",
    tag: "MAIN",
    isMainnet: true,
    rpc: "https://rpc.gno.land:443",
    indexer: "https://indexer.gno.land/graphql/query",
    gnoweb: "https://gno.land",
    swapApi: "https://api.gnoswap.io",
    faucet: null,
    guard: env.VITE_GUARD_REALM_MAINNET || "gno.land/r/g17ua6tue6kglxxj95f3asrpm4e2ytwgq4f977xq/zetora/guard",
  },
];

export const networkById = (id) => networks.find((n) => n.id === id) ?? null;
