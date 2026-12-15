# Zetora Wallet

A Gno.land wallet you can talk to. It tries every transaction before you sign and tells you, in plain words, if you are going to lose money.

Built for the Gnome Tavern hackathon.

| | Link |
|---|---|
| Testnet realm | [gno.land/r/g17ua6tue6kglxxj95f3asrpm4e2ytwgq4f977xq/zetora/guard](https://onyx.testnets.gno.land/r/g17ua6tue6kglxxj95f3asrpm4e2ytwgq4f977xq/zetora/guard) |
| Testnet publish transaction | `aX/wA0hX+AkNUGiv9Ew6hqqQHFDKPcrv+knLFSjac5M=`, block 1880509 |
| Mainnet realm | Not published yet |
| Demo video | Not recorded yet |

## What it does

- **Connects to Gno.land sites.** The browser extension offers the same interface as the Adena wallet, so sites that support Adena can ask Zetora to connect and approve transactions.
- **Scans before you sign.** Each transaction is run on a node without being sent. You see what leaves, what comes back, the fee, and warnings such as "You pay and get nothing back".
- **Swaps on GnoSwap.** Live prices from the exchange's own router. It approves only the exact amount.
- **Takes commands in chat.** "Swap 2 GNOT to GNS", "Is gno.land/r/demo/game safe?", "Never send more than 5 GNOT". These open a filled in screen. Chat can never sign.
- **Zetora Guard, on chain.** A Gno realm where anyone can warn about or vouch for an app, and where you store spending limits that this wallet enforces.

## Run it

Needs Node 22 or newer.

```bash
npm ci
npm run dev          # web app at http://localhost:5173
npm run build:ext    # browser extension in dist-extension/
npm run check        # lint, tests and both builds
npm run check:guard  # runs the contract logic on a live testnet node, read only
```

To install the extension: open `chrome://extensions`, turn on Developer mode, choose Load unpacked and pick `dist-extension`.

Reviewers: start with [JUDGES.md](JUDGES.md).

## How a transaction is checked

1. A site or a wallet screen asks for a transaction.
2. The wallet rebuilds it from known fields and refuses it if it is for another account.
3. A node runs it without sending it. The wallet reads every resulting event.
4. It adds live prices, the app's age, Guard warnings and your own limits.
5. You see one headline and the reasons. High risk needs an extra tick. A failing transaction, or one past your limit, cannot be approved.

## Code map

| Path | What is inside |
|---|---|
| `contracts/guard` | The Zetora Guard realm and its Gno tests |
| `extension/public` | Site connection: page script, relay and background worker |
| `src/services/safety` | The scanner and its tests |
| `src/services/gno` | Network access, signing, swaps, history |
| `src/services/wallet` | Encrypted key storage |
| `src/components/wallet/TransactionReview.jsx` | The only screen that signs |
| `examples/connect` | A small test site |

## Publish Zetora Guard

Open **Guard** in the wallet, choose the network and press **Check and publish**. It is published under your own address: `gno.land/r/<your address>/zetora/guard`. Reviewers must enable new code before it works. On 15 December 2026, the last 60 approvals took about 9 blocks on testnet. On mainnet the middle wait was about 15 hours and the longest about 3.6 days.

The app already uses our testnet realm. To use another one, set `VITE_GUARD_REALM_TESTNET` or `VITE_GUARD_REALM_MAINNET` and rebuild.

## Limits, stated plainly

- Not audited. Keep only small amounts in it.
- A clean scan is not proof of safety. An app can behave differently between the check and the real transaction.
- Guard notes are opinions from accounts. One person can own many accounts.
- Spending limits are enforced by this wallet, not by the chain. They count GNOT, not other tokens.
- To run the check, the wallet signs a copy with a fee far below the network minimum. We rely on that minimum to stop the copy from being accepted as a real transaction.
- History covers about the last 25 days. The approvals page lists only approvals you made directly.
- Not built: buying NFTs, and the `Sign` and `SignTx` site requests. They answer "not supported".
- The Gno test file in `contracts/guard` has not been run with the Gno toolchain. `npm run check:guard` runs the same source as rewritten closures on a node, which checks the logic. The package itself builds and runs on testnet.

## Keys

The recovery phrase is encrypted with your password (PBKDF2 with 600,000 rounds, then AES GCM) and stays on your device. The extension keeps the unlocked key in browser memory and locks after 15 idle minutes. Only your public address and chat text go to the chat service. Clear commands are answered on your device and never reach it.
