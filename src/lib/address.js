// Format check only (g1 followed by 38 characters). It does not prove the address
// exists or is safe. The backend's /address/:addr/risk does the real check.
export const isValidAddress = (a) => /^g1[0-9a-z]{38}$/.test((a ?? "").trim());