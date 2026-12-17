# Zetora Wallet

**A Gno.land wallet you can talk to. It tries every transaction before you sign and tells you, in plain words, if you are going to lose money.**

Most wallets show you a wall of code and an Approve button. Zetora runs the transaction on the network first, without sending it, and tells you what would really happen: what leaves your wallet, what comes back, and what looks wrong.

It is a browser extension and a web app, on Gno.land mainnet and the Onyx testnet. Built for the Gnome Tavern hackathon.

| | |
|---|---|
| Web app | https://zetawallet.vercel.app |
| Testnet realm | [gno.land/r/g17ua6tue6kglxxj95f3asrpm4e2ytwgq4f977xq/zetora/guard](https://onyx.testnets.gno.land/r/g17ua6tue6kglxxj95f3asrpm4e2ytwgq4f977xq/zetora/guard) |
| Testnet publish transaction | `aX/wA0hX+AkNUGiv9Ew6hqqQHFDKPcrv+knLFSjac5M=`, block 1880509 |
| Mainnet realm | Not published yet |
| Demo video | Not recorded yet |
| For reviewers | [Review guide](docs/review-guide.md), about five minutes |

## Features

**Checks before you sign.** You get one headline and the reasons, for example "You pay and get nothing back" or "Unlimited access to your tokens". A transaction that would fail cannot be approved.

**Chat commands.** Type "Swap 2 GNOT to GNS", "Is gno.land/r/demo/game safe?" or "Never send more than 5 GNOT". Zetora fills in the screen and you approve.

**Paste any token.** Paste a token path to see its name, price, pool size and volume. Then type "Buy it with 1 GNOT".

**Open any app or NFT.** Paste a Gno.land link to see an app's age, its warnings and every button it offers, then use it from the wallet.

**Swaps.** Live prices from the GnoSwap router. Zetora approves only the exact amount.

**AI spending, if you want it.** Off by default. You set a limit, an end date, the hours and what the AI may do. Gno.land itself rejects anything over the limit.

**Works with Gno.land sites.** The extension offers the same interface as the Adena wallet, so sites built for Adena can connect.

**Zetora Guard.** An on chain list where people warn about or vouch for apps, and where you store your own spending limit.

## Quick start

You need Node 22 or newer.

```bash
git clone https://github.com/Khaleed2480/zetawallet
cd zetawallet/frontend
npm ci
npm run dev
```

The web app opens at http://localhost:5173. No settings are needed.

### Install the extension

1. Download it from the [website](https://zetawallet.vercel.app/#extension) and unzip it, or run `npm run build:ext` in `frontend`.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Choose **Load unpacked** and pick the `zetora-extension` folder, or `dist-extension` in the project root if you built it.
4. Create a wallet, then get free test GNOT from https://faucet.gno.land.

### Commands

Run these inside `frontend`.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the web app |
| `npm run build` | Builds the web app into `frontend/dist`, with the extension as a download |
| `npm run build:ext` | Builds the extension into `dist-extension` |
| `npm test` | Runs the tests |
| `npm run check` | Lint, tests and both builds |
| `npm run check:guard` | Runs the contract logic on a live testnet node, read only |

Settings are optional and listed in [`frontend/.env.example`](frontend/.env.example).

## Project structure

```
contracts/
  guard/             Zetora Guard realm, written in Gno, with its tests
  scripts/           Read only check of the contract on a live node
frontend/
  extension/         Extension page, background worker and site connection
  src/
    pages/           One folder for each screen
    components/      Shared interface parts
    hooks/           Wallet, chat and live data state
    layouts/         Page frames for web and side panel
    services/
      ai/            Chat commands, pasted links, AI spending
      gno/           Network access, signing, swaps, history
      safety/        The transaction scanner
      wallet/        Encrypted key storage and site sign in
  examples/connect/  A small site for testing the connection
backend/             Django API for the AI chat, with tests and examples
docs/                Review guide and demo script
```

The chat server never receives a key, and commands, checks and swaps work without it. The Django backend and its local setup, API contracts, and deployment notes are in [backend/README.md](backend/README.md).

## How it works

### Checking a transaction

1. A site or a wallet screen asks for a transaction.
2. Zetora rebuilds it from known fields and refuses it if it is for another account.
3. A Gno.land node runs it without sending it, and Zetora reads every resulting event.
4. Zetora adds live prices, the app's age, Guard warnings and your own limits.
5. You see the result. High risk needs an extra tick. A transaction past your limit cannot be approved.

### Keeping AI spending limited

- The AI gets its own Gno.land session key with a cap, an end date and a short list of allowed actions. The network enforces all three, fees included.
- Only a clear order that you type yourself can spend. Suggested buttons and replies from the chat server cannot.
- Every order is checked first. Any real warning stops it and hands it to you.
- Selling is a separate choice, off by default. The network cap counts GNOT only, so a sale is signed by the main wallet under the app's own checks: you must type the order, the price must match the market, and the GNOT returns to you. For the same reason, wrapped GNOT you already hold is not protected by the cap.
- The hours are kept by the app, not by the network.

### Zetora Guard

The realm never holds funds. Anyone can call it, and any wallet can read it.

| Function | What it does |
|---|---|
| `Warn(target, reason)` | Warns people about an app or address |
| `Vouch(target, reason)` | Says you trust it |
| `Withdraw(target)` | Removes your note |
| `SetRules(maxSend, blockWarned)` | Stores your own limits |
| `ClearRules()` | Removes them |
| `Status(target)` and `RulesOf(owner)` | Read the notes and limits |

To publish your own copy, open **Guard** in the wallet and press **Check and publish**. It goes to `gno.land/r/<your address>/zetora/guard`. New code on Gno.land needs approval before it works. Then set `VITE_GUARD_REALM_TESTNET` or `VITE_GUARD_REALM_MAINNET` and rebuild.

### Keys and privacy

The recovery phrase is encrypted with your password (PBKDF2 with 600,000 rounds, then AES GCM) and stays on your device. The wallet locks after 15 idle minutes. Only your public address and chat text go to the chat server. Clear commands are answered on your device and never reach it.

## Tested with real sites

Tried on 15 December 2026 with a public test account. No transaction was approved.

| Site | Result |
|---|---|
| gnoswap.io | Connects, switches network and reads the account |
| gno.world | Connects and reads the account |
| Gno.land app pages | The **Execute** button opens the Zetora check |
| memba.club | Connects, but its login does not work. It asks for a raw signature that would skip our checks, so we refuse it |

## Known limits

- Not audited. Keep only small amounts in it.
- A clean check is not proof of safety. An app can behave differently between the check and the real transaction.
- Guard notes are opinions. One person can own many accounts.
- Your own spending limit is enforced by this wallet, not by the network. It counts GNOT, not other tokens.
- To run the check, the wallet signs a copy with a fee far below the network minimum. We rely on that minimum to stop the copy from being accepted as a real transaction.
- History covers about the last 25 days. The approvals page lists only approvals you made directly.
- Gno.land has no shared NFT market. You can use the Buy button of an NFT app, but you enter the price yourself.
- The `Sign` and `SignTx` site requests answer "not supported".
- The Gno tests in `contracts/guard` have not been run with the Gno toolchain. `npm run check:guard` checks the same logic on a live node. The package itself builds and runs on testnet.

## Built with

React, Vite and Tailwind CSS for the app. Django for the chat server. Gno for the contract. The official Gno.land JavaScript client for keys and signing.
