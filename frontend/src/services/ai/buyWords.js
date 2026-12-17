// The ways people ask to buy. Shared by the chat and AI spending, so both understand the same words.
export const AMOUNT = "(?:\\d+(?:\\.\\d+)?|\\.\\d+)";
const NOT_TOKEN = "(?!(?:with|for|using|worth|of|in|on|to|if|when|and|please|now|more|again|some|the)\\b)";
const TOKEN = `(?:gno\\.land/r/[\\w./-]*\\w|${NOT_TOKEN}[a-z]\\w*)`;

const MONEY = `(?<money>\\$\\s*${AMOUNT}|${AMOUNT}\\s*(?:gnots?|usd|dollars?|bucks?|\\$))`;
const WHAT = `(?:the\\s+)?(?<token>${TOKEN})(?:\\s+(?:tokens?|coins?))?`;
const BUY = "(?:buy|get)\\s+(?:me\\s+)?";

const phrases = [
  `${BUY}(?:some\\s+)?${WHAT}\\s+(?:with|for|using|worth)\\s+(?:of\\s+)?${MONEY}`, // buy GNS with 1 GNOT
  `${BUY}${MONEY}\\s+(?:worth\\s+)?(?:(?:of|in)\\s+)?${WHAT}`, // buy $20 worth of GNS
  `(?:use|spend)\\s+${MONEY}\\s+(?:to\\s+(?:buy|get)|on)\\s+(?:some\\s+)?${WHAT}`, // spend 1 GNOT on GNS
  `(?:swap|convert|exchange|trade)\\s+${MONEY}\\s+(?:to|for|into)\\s+${WHAT}`, // swap 1 GNOT to GNS
];

// Small words before an order that do not change it. Questions and conditions are not in this list.
export const FILLER = "(?:(?:please|nice|ok|okay|great|cool|good|now|then|so|and|thanks)[\\s,.!]+)*";

const anywhere = phrases.map((p) => new RegExp(`(?:^|\\s)${p}`, "i"));
const exact = phrases.map((p) => new RegExp(`^${FILLER}${p}(?:\\s+(?:please|now))*\\s*[.!]?$`, "i"));

export const isIt = (word) => /^(it|this|that|them|these|those)$/i.test(word ?? "");

// "$20" and "20 dollars" give usd. "20 GNOT" gives amount.
function readMoney(text) {
  const [value] = /\d+(?:\.\d+)?|\.\d+/.exec(text);
  return /\$|usd|dollar|buck/i.test(text) ? { usd: value } : { amount: value };
}

// exactly = true matches only a message that is nothing but the order.
export function parseBuy(text, exactly = false) {
  for (const pattern of exactly ? exact : anywhere) {
    const found = pattern.exec(text.trim());
    if (found) return { ...readMoney(found.groups.money), token: found.groups.token };
  }
  return null;
}

const ANSWER = new RegExp(`^${FILLER}(\\$\\s*)?(${AMOUNT})\\s*(gnots?|usd|dollars?|bucks?|\\$)?(?:\\s+worth)?(?:\\s+(?:of it|please))*\\s*[.!]?$`, "i");

// After "How much?", a bare answer such as "$5" or "1 GNOT" completes the order.
export function completeAnswer(text, asks) {
  const answer = asks && ANSWER.exec(text.trim());
  if (!answer) return text;
  const [, sign, amount, unit] = answer;
  return `buy ${asks.key} with ${sign ? `$${amount}` : `${amount} ${unit ?? "GNOT"}`}`;
}
