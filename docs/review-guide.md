# Review in five minutes

## 1. Automated checks

```bash
cd frontend
npm ci
npm test
npm run check:guard
```

Expected: every test passes, then 14 lines that start with `PASS`. The last one is a check that must fail inside the VM, which shows the others can fail.

## 2. Connect a site

Still in `frontend`:

```bash
npm run build:ext
npx vite examples/connect --port 5199
```

1. Open `chrome://extensions`, turn on Developer mode, choose Load unpacked and pick `dist-extension` in the project root.
2. Create a wallet and get test GNOT from https://faucet.gno.land.
3. Open http://localhost:5199 and press **Connect wallet**. The wallet window names the site and what it can see.
4. Press **Pay 0.2 GNOT for nothing**. Expected headline: **You pay and get nothing back**.
5. Press **Ask for unlimited wugnot**. Expected headline: **Unlimited access to your tokens**.

If you also use Adena, turn it off first. Zetora does not replace it.

## 3. Swap by chat

Type `Swap 1 GNOT to GNS`, press **Open swap**, then **Check this swap**. The price comes from the GnoSwap router.

Then paste `gno.land/r/gnoswap/gns.GNS` in the chat. Expected: the token's name, price and pool size. Type `Buy it with 1 GNOT` to set up the swap.

To use any app, open **More**, then **Apps**, and pick one from **Busy right now** or paste its link.

## 4. AI spending

Open **More**, then **AI Spending**. Turn it on with a limit of 2 GNOT and approve once. In the AI chat type `Buy GNS with 1 GNOT`. Expected: it buys without asking again. Then type `Buy GNS with 5 GNOT`. Expected: it refuses because that is over the limit.

## 5. Zetora Guard

Open **Guard**. Warn about an app, set a limit of 1 GNOT, then try to send 2 GNOT. Expected: **Over your own limit**, with no way to approve.

This step needs the realm to be live on the network you chose. See the table at the top of the README.

## Where the criteria are met

| Criterion | Weight | Where to look |
|---|---|---|
| Technical | 40 | `contracts/guard`, `frontend/src/services/safety`, `frontend/extension/public` |
| User appeal | 20 | The review screen and the swap page |
| Creativity | 20 | Plain loss warnings from a test run, and limits set by chat and stored on chain |
| Docs and demo | 20 | This guide, the README and `docs/demo-script.md` |
