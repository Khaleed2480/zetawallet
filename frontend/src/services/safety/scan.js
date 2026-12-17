import { fromUnits, parseCoins, ugnotIn } from "../gno/units.js";

// Receipts count only from the standard token libraries. Spending counts from any source.
const TOKEN_LIBRARIES = ["gno.land/p/nt/grc20/", "gno.land/p/demo/tokens/grc20"];
const UNLIMITED = 1n << 62n;
const DAY = 86_400_000;

const short = (value) => (value.length > 40 ? `${value.slice(0, 18)}...${value.slice(-12)}` : value);
const tokenKey = (raw) => raw.replace(/\.\d{7}$/, "");
const toBig = (value) => (/^\d+$/.test(value ?? "") ? BigInt(value) : null);

// Adds up what leaves and what reaches the account in a simulation.
export function summarizeEvents(events, address) {
  const changes = new Map();
  const approvals = new Map();
  let deposit = 0n;
  let unreadable = 0;
  const add = (key, amount) => changes.set(key, (changes.get(key) ?? 0n) + amount);

  for (const event of events) {
    if (event.kind === "transfer") {
      const coins = parseCoins(event.amount);
      if (!coins) unreadable += 1;
      for (const { denom, amount } of coins ?? []) {
        if (event.from === address) add(denom, -amount);
        if (event.to === address) add(denom, amount);
      }
    } else if (event.kind === "deposit") deposit += ugnotIn(event.amount);
    else if (event.kind === "refund") deposit -= ugnotIn(event.amount);
    else if (event.kind === "event" && event.name === "Transfer" && event.attrs.token) {
      const amount = toBig(event.attrs.value);
      const key = tokenKey(event.attrs.token);
      if (amount === null) continue;
      if (event.attrs.from === address) add(key, -amount);
      if (event.attrs.to === address && TOKEN_LIBRARIES.some((p) => event.pkgPath.startsWith(p))) add(key, amount);
    } else if (event.kind === "event" && event.name === "Approval" && event.attrs.owner === address) {
      const amount = toBig(event.attrs.value);
      if (amount !== null) approvals.set(`${event.attrs.token} ${event.attrs.spender}`, { token: tokenKey(event.attrs.token), spender: event.attrs.spender, amount });
    } else if (event.kind === "unknown") unreadable += 1;
  }
  return {
    changes: [...changes].filter(([, amount]) => amount !== 0n).map(([key, amount]) => ({ key, amount })),
    approvals: [...approvals.values()].filter((a) => a.amount > 0n),
    deposit,
    unreadable,
  };
}

// Every app and address the messages touch directly.
export function targetsOf(messages) {
  const targets = messages.map(({ type, value }) =>
    type === "/bank.MsgSend" ? value.to_address : type === "/vm.m_call" ? value.pkg_path : null
  );
  return [...new Set(targets.filter(Boolean))];
}

export function describeMessage({ type, value }) {
  switch (type) {
    case "/bank.MsgSend":
      return `Send ${coinText(value.amount)} to ${value.to_address}`;
    case "/vm.m_call":
      return `Call ${value.func} on ${value.pkg_path}${value.send ? ` with ${coinText(value.send)}` : ""}`;
    case "/vm.m_addpkg":
      return `Publish code at ${value.package.path}`;
    case "/auth.m_create_session":
      return `Let the AI key spend up to ${coinText(value.spend_limit)}${value.spend_period ? ` every ${Number(value.spend_period) / 3600} hours` : ""} until ${new Date(Number(value.expires_at) * 1000).toLocaleDateString()}. Allowed: ${value.allow_paths.join(", ")}`;
    case "/auth.m_revoke_session":
      return "Remove the AI key, so it can no longer spend";
    default:
      return "Run custom code as your account";
  }
}

const coinText = (text) =>
  (parseCoins(text) ?? []).map((c) => (c.denom === "ugnot" ? `${fromUnits(c.amount)} GNOT` : `${c.amount} ${c.denom}`)).join(" and ") || "nothing";

// Turns messages, a simulation and on chain facts into plain findings. It never calls the network.
export function scan({ messages, simulation, address, balance, tokens = {}, prices = {}, notes = {}, packages = {}, rules = null, guardChecked = false, fromSite = false, now = Date.now() }) {
  const findings = [];
  const find = (level, title, detail, blocks = false) => findings.push({ level, title, detail, blocks });
  const nameOf = (key) => (key === "ugnot" ? "GNOT" : tokens[key]?.symbol ?? `unknown token ${short(key)}`);
  const decimalsOf = (key) => (key === "ugnot" ? 6 : tokens[key]?.decimals ?? 0);
  const amountText = (key, amount) => `${fromUnits(amount < 0n ? -amount : amount, decimalsOf(key))} ${nameOf(key)}`;

  if (simulation.failed) {
    find("high", "This would fail", `We tried it on the network first and it was rejected: ${simulation.reason} You would pay a fee for nothing.`, true);
  }

  const { changes, approvals, deposit, unreadable } = summarizeEvents(simulation.events, address);
  const out = changes.filter((c) => c.amount < 0n);
  const incoming = changes.filter((c) => c.amount > 0n);
  const gnotOut = -(changes.find((c) => c.key === "ugnot")?.amount ?? 0n);
  const declaredOut = messages.reduce((sum, m) => sum + ugnotIn(m.type === "/bank.MsgSend" ? m.value.amount : m.value.send), 0n);
  const spent = gnotOut > 0n ? gnotOut : 0n;
  const fee = simulation.fee ?? 0n;

  if (!simulation.failed && balance != null) {
    const total = spent + (deposit > 0n ? deposit : 0n) + fee;
    if (total > balance) find("high", "Not enough GNOT", `This needs ${fromUnits(total)} GNOT including fees. You have ${fromUnits(balance)}.`, true);
    else if (spent > 0n && spent * 10n >= balance * 9n) find("high", "This spends almost all your GNOT", `You would send ${fromUnits(spent)} of your ${fromUnits(balance)} GNOT.`);
    else if (spent > 0n && spent * 2n >= balance) find("review", "This spends over half your GNOT", `You would send ${fromUnits(spent)} of your ${fromUnits(balance)} GNOT.`);
  }

  if (spent > 0n && fee * 5n >= spent) {
    find("review", "The fee is high for this amount", `The network fee is ${fromUnits(fee)} GNOT to move ${fromUnits(spent)} GNOT. A larger amount costs about the same fee.`);
  }

  const tokenPaths = new Set(Object.keys(tokens).map((key) => key.slice(0, key.lastIndexOf("."))));
  const ownTransfer = ({ type, value }) => !fromSite && type === "/vm.m_call" && value.func === "Transfer" && tokenPaths.has(value.pkg_path);
  const plainSend = messages.every((m) => m.type === "/bank.MsgSend" || ownTransfer(m));
  if (out.length && !incoming.length && !plainSend) {
    find(fromSite ? "high" : "review", "You pay and get nothing back", `${out.map((c) => amountText(c.key, c.amount)).join(" and ")} leaves your wallet and no tokens come back. That can be normal for a game or a fee. If you expected to receive something, stop.`);
  }

  const worth = (list) =>
    list.every((c) => prices[c.key] && (c.key === "ugnot" || tokens[c.key]))
      ? list.reduce((sum, c) => sum + Math.abs(Number(fromUnits(c.amount, decimalsOf(c.key)))) * prices[c.key].usd, 0)
      : null;
  if (out.length && incoming.length) {
    const paid = worth(out);
    const received = worth(incoming);
    if (paid > 0 && received !== null) {
      const loss = ((paid - received) / paid) * 100;
      if (loss >= 5) find(loss >= 15 ? "high" : "review", "You are going to lose money", `You get back about ${loss.toFixed(0)}% less than you pay, at current prices.`);
    } else find("review", "Value unknown", "There is no market price for one of these tokens, so we cannot tell if this is a fair trade.");
  }

  for (const approval of approvals) {
    const used = out.some((c) => c.key === approval.token && -c.amount === approval.amount);
    const wrapped = messages.some((m) => m.value.func === "Deposit" && ugnotIn(m.value.send) === approval.amount);
    if (approval.amount >= UNLIMITED) {
      find("high", "Unlimited access to your tokens", `${short(approval.spender)} could take all your ${nameOf(approval.token)}, now and later, without asking again.`);
    } else if (!used && !wrapped) {
      find("review", "Lets someone else spend your tokens", `${short(approval.spender)} could take up to ${amountText(approval.token, approval.amount)} later without asking again.`);
    }
  }

  for (const { type, value } of messages) {
    if (type === "/vm.m_run") find("high", "Runs custom code as you", "This is not a normal app button. The code can do anything your account can do. Only continue if you wrote it or trust who did.");
    if (type === "/auth.m_create_session") {
      find("review", "Lets the AI spend without asking", `It can spend up to ${coinText(value.spend_limit)}${value.spend_period ? " each period" : " in total"}, fees included. Gno.land rejects anything above that.`);
    }
    if (type === "/vm.m_addpkg") find("review", "Publishes code for good", `The code at ${value.package.path} cannot be removed later. Reviewers enable it afterwards, and a storage deposit is locked then. This test run does not prove the code works.`);
    if (type === "/vm.m_call" && /^(SetApprovalForAll|ApproveForAll)$/i.test(value.func)) {
      find("high", "Access to your whole collection", "The other side could move every NFT you own in this collection, at any time.");
    }
  }

  for (const target of targetsOf(messages)) {
    const note = notes[target];
    if (note?.warnings > 0) {
      const mostlyBad = note.warnings > note.vouches;
      find(mostlyBad ? "high" : "review", "People have warned about this", `${note.warnings} warned and ${note.vouches} vouched for ${short(target)} on Zetora Guard.`, mostlyBad && !!rules?.blockWarned);
    }
    const published = packages[target]?.publishedAt;
    if (published && now - published < 7 * DAY) {
      const days = Math.floor((now - published) / DAY);
      find("review", "Very new app", `${short(target)} was published ${days < 1 ? "less than a day" : days === 1 ? "1 day" : `${days} days`} ago.`);
    }
  }

  const limitBase = spent > declaredOut ? spent : declaredOut;
  if (rules?.maxSend > 0n && limitBase > rules.maxSend) {
    find("high", "Over your own limit", `Your rule allows ${fromUnits(rules.maxSend)} GNOT per transaction. This sends ${fromUnits(limitBase)}.`, true);
  }
  if (unreadable > 0) find("review", "Part of this could not be read", "The network returned details this wallet does not understand yet.");
  if (!guardChecked) find("info", "Community warnings not checked", "Zetora Guard could not be read on this network.");

  const level = findings.some((f) => f.level === "high") ? "high" : findings.some((f) => f.level === "review") ? "review" : "low";
  const headline = findings.find((f) => f.blocks)?.title ?? findings.find((f) => f.level === level)?.title ?? "Nothing unusual found";
  return {
    level,
    headline: level === "low" ? "Nothing unusual found" : headline,
    blocked: findings.some((f) => f.blocks),
    findings,
    changes: changes.map((c) => ({ ...c, symbol: nameOf(c.key), text: `${c.amount < 0n ? "-" : "+"}${amountText(c.key, c.amount)}` })),
    deposit,
    fee,
  };
}
