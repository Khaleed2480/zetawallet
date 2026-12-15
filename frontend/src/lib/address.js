const ALPHABET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
const GENERATOR = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];

// Checks the built in checksum, so a mistyped address is caught before sending.
export function isValidAddress(input) {
  const address = (input ?? "").trim();
  if (!/^g1[0-9a-z]{38}$/.test(address)) return false;
  let check = 1;
  const values = [3, 0, 7, ...[...address.slice(2)].map((c) => ALPHABET.indexOf(c))];
  if (values.includes(-1)) return false;
  for (const value of values) {
    const top = check >> 25;
    check = ((check & 0x1ffffff) << 5) ^ value;
    for (let i = 0; i < 5; i++) if ((top >> i) & 1) check ^= GENERATOR[i];
  }
  return check === 1;
}
