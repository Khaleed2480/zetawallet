# Review in five minutes

## 1. Automated checks

```bash
npm ci
npm test
npm run check:guard
```

Expected: every test passes, then 14 lines that start with `PASS`. The last one is a check that must fail inside the VM, which shows the others can fail.

## 2. Connect a site

```bash
npm run build:ext
npx vite examples/connect --port 5199
```

1. Open `chrome://extensions`, turn on Developer mode, choose Load unpacked and pick `dist-extension`.
2. Create a wallet and get test GNOT from https://faucet.gno.land.
3. Open http://localhost:5199 and press **Connect wallet**. The wallet window names the site and what it can see.
4. Press **Pay 0.2 GNOT for nothing**. Expected headline: **You pay and get nothing back**.
5. Press **Ask for unlimited wugnot**. Expected headline: **Unlimited access to your tokens**.

If you also use Adena, turn it off first. Zetora does not replace it.

## 3. Swap by chat

Type `Swap 1 GNOT to GNS`, press **Open swap**, then **Check this swap**. The price comes from the GnoSwap router.

## 4. Zetora Guard

Open **Guard**. Warn about an app, set a limit of 1 GNOT, then try to send 2 GNOT. Expected: **Over your own limit**, with no way to approve.

This step needs the realm to be live on the network you chose. See the table at the top of the README.

## Where the criteria are met

| Criterion | Weight | Where to look |
|---|---|---|
| Technical | 40 | `contracts/guard`, `src/services/safety`, `extension/public` |
| User appeal | 20 | The review screen and the swap page |
| Creativity | 20 | Plain loss warnings from a test run, and limits set by chat and stored on chain |
| Docs and demo | 20 | This file, the README and `DEMO.md` |
