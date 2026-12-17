import { ROUTER, WUGNOT } from "../gno/gnoswap.js";
import { aiWalletFor, getSession, remainingOf } from "../gno/session.js";
import { fromUnits, toUnits } from "../gno/units.js";
import { AMOUNT, parseBuy } from "./buyWords.js";
import { isValidAddress } from "../../lib/address.js";

const KEY = "zetora-ai-spending";
const idOf = (network, address) => `${network.id} ${address}`;

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

// Choices kept on this device. No key or secret is in here.
export const readSettings = (network, address) => readAll()[idOf(network, address)] ?? null;

export function saveSettings(network, address, settings) {
  const all = readAll();
  if (settings) all[idOf(network, address)] = settings;
  else delete all[idOf(network, address)];
  localStorage.setItem(KEY, JSON.stringify(all));
}

export const pathsFor = ({ canBuy, canSend }) => [
  ...(canBuy ? [`vm/exec:${WUGNOT}`, `vm/exec:${ROUTER}`] : []),
  ...(canSend ? ["bank/send"] : []),
];

// The AI key and what the network says about it. The replaced key is checked in case a change failed.
export async function loadAiKey({ network, address, wallet }) {
  const settings = readSettings(network, address);
  if (!settings) return { settings: null, key: null, session: null };
  for (const choice of [settings, settings.previous].filter(Boolean)) {
    const key = await aiWalletFor(wallet, network, choice.nonce);
    const session = await getSession(network, address, await key.getAddress());
    if (session) return { settings: { ...choice, paused: settings.paused }, key, session };
  }
  return { settings, key: null, session: null };
}

// Hours are in this device's time. A window such as 22 to 6 runs past midnight.
export function inHours({ fromHour, toHour }, now = new Date()) {
  if (fromHour === toHour) return true;
  const hour = now.getHours();
  return fromHour < toHour ? hour >= fromHour && hour < toHour : hour >= fromHour || hour < toHour;
}

export const hourText = (hour) => `${String(hour).padStart(2, "0")}:00`;

const SEND = new RegExp(`^(?:please\\s+)?(?:send|transfer|pay)\\s+(${AMOUNT})\\s*gnots?\\s+to\\s+(g1[a-z0-9]{38})(?:\\s+please)?\\s*[.!]?$`, "i");

// Only a message that is nothing but a clear order may spend. Questions and conditions never match.
export function parseOrder(message) {
  const text = message.trim();
  const send = SEND.exec(text);
  if (send) return { type: "send", amount: send[1], to: send[2].toLowerCase() };
  const buy = parseBuy(text, true);
  return buy && { type: "buy", ...(buy.usd ? { usd: buy.usd } : { amount: buy.amount }), symbol: buy.token };
}

// Why the AI may not act at this time, or null.
export function timeRefusal(settings, session, now = new Date()) {
  if (session.expiresAt && session.expiresAt * 1000 <= now.getTime()) return "Your permission for AI spending has ended.";
  if (!inHours(settings, now)) return `It is outside the hours you set, ${hourText(settings.fromHour)} to ${hourText(settings.toHour)}.`;
  return null;
}

// Why the AI may not do this, or null when the user's settings allow it.
export function refusalFor(order, settings, session, now = new Date()) {
  const amount = toUnits(order.amount);
  if (!amount) return "The amount is not valid.";
  if (order.type === "send" && !settings.canSend) return "You have not allowed me to send GNOT.";
  if (order.type === "buy" && !settings.canBuy) return "You have not allowed me to buy tokens.";
  if (order.type === "send" && !isValidAddress(order.to)) return "That address has a typing mistake in it.";
  const late = timeRefusal(settings, session, now);
  if (late) return late;
  const left = remainingOf(session, now.getTime() / 1000);
  if (amount > left) return `That is over your AI limit. I can still spend ${fromUnits(left)} GNOT, fees included.`;
  return null;
}

// A larger order costs about the same fee, so this note alone does not stop the AI.
const HARMLESS = ["The fee is high for this amount"];
export const safeForAi = (report) =>
  !report.blocked && report.level !== "high" && report.findings.every((f) => f.level === "info" || HARMLESS.includes(f.title));
