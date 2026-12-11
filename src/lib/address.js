// Format check only (0x + 40 hex characters). It does not prove the address is safe or owned by anyone.
export const isValidAddress = (a) => /^0x[a-fA-F0-9]{40}$/.test(a.trim());