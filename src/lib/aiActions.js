export function resolveAction(action) {
  switch (action?.type) {
    case "OPEN_SEND":
      return { to: "/app/send-receive", state: { token: action.token, amount: action.amount } };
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