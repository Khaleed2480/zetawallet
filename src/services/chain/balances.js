import { getHoldings } from "@/services/gno/tokens";

export const getTokens = (network, address) => getHoldings(network, address.toLowerCase());
