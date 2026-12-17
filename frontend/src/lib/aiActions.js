export function resolveAction(action) {
  switch (action?.type) {
    case "OPEN_SEND":
      return { to: "/app/send", state: { token: action.token, amount: action.amount, to: action.to } };
    case "OPEN_SWAP":
      return { to: "/app/swap", state: { from: action.from, to: action.to, amount: action.amount } };
    case "OPEN_APP":
      return { to: "/app/apps", state: { link: action.link } };
    case "OPEN_GUARD":
      return { to: "/app/guard", state: { target: action.target, limit: action.limit } };
    case "OPEN_AI_SPENDING":
      return { to: "/app/ai-spending" };
    case "OPEN_ASSETS":
      return { to: "/app/assets" };
    case "OPEN_TRANSACTIONS":
      return { to: "/app/transactions" };
    case "OPEN_APPROVALS":
      return { to: "/app/approvals" };
    case "OPEN_LEARN":
      return { to: "/app/learn" };
    default:
      return null;
  }
}
