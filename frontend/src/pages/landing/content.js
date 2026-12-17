import { KeyRound, MessageCircle, ReceiptText } from "lucide-react";

export const features = [
  [MessageCircle, "Ask in plain words", "Say what you want to do and the wallet opens the right screen with the details filled in."],
  [ReceiptText, "Know before you approve", "Every transaction is tried first without sending it. You see what leaves, what comes back, and a plain warning if you would lose money."],
  [KeyRound, "Keep your own keys", "Your keys are encrypted with your password and stay on your device."],
];

export const steps = [
  ["Create your wallet", "Set a password and write down your recovery phrase."],
  ["Add GNOT", "Use free test coins from faucet.gno.land, or switch to mainnet."],
  ["Ask your wallet", "Say what you want, like swapping 2 GNOT to GNS."],
  ["Read the warning", "See what you pay, what you get and what looks wrong."],
  ["You approve it", "The final decision is yours. The AI spends only if you turn that on and set a limit."],
];

export const faqs = [
  ["Can I use real money?", "Yes, on Gno.land mainnet. It is new software and has not been audited, so keep only small amounts in it."],
  ["Can the AI move my funds?", "Not unless you turn on AI Spending. It is off at first. If you turn it on, you set a limit and an end date, and Gno.land itself rejects anything above them."],
  ["Can it stop every scam?", "No. It catches many common tricks, but a clean check is not a promise. If a deal looks too good, do not approve it."],
  ["What if I forget my password?", "Restore your wallet with your recovery phrase. We cannot recover it for you, so keep the phrase somewhere safe."],
  ["What is not ready yet?", "The extension is not on the Chrome Web Store yet, the wallet has not been audited, and sites that need a shared multisig wallet are not supported."],
];
