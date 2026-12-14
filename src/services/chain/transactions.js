import { api, USE_MOCK } from "@/services/api/client";
import { isGno, getTokens, getReportedIncoming } from "./balances";

function ago(iso) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.floor(s / 60)} mins ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hours ago`;
  return `${Math.floor(s / 86400)} days ago`;
}

// The backend's latest_incoming_transfer, shown as a confirmed receipt.
// Field names are my best guess from the guide's transaction rows.
function receiptRow(r, me) {
  const symbol = r.token?.symbol ?? r.symbol ?? "GNOT";
  const amount = `${r.token?.amount ?? r.amount ?? "?"} ${symbol}`;
  return {
    id: `${r.hash ?? "receipt"}-reported`,
    type: "receive",
    title: `Received ${amount}`,
    network: "Onyx",
    time: r.timestamp ? ago(r.timestamp) : "Recently",
    status: "success",
    amount,
    fee: "—",
    hash: r.hash,
    from: r.sender,
    to: r.recipient ?? me,
    contract: "Native bank transfer",
  };
}

// Backend: GET /wallet/:address/transactions?network=gno
export async function getTransactions(address) {
  if (!address || !isGno(address) || USE_MOCK) return [];
  const me = address.toLowerCase();

  try {
    const res = await api(`/wallet/${encodeURIComponent(me)}/transactions?network=gno`);
    const rows = (res.transactions ?? []).map((t) => {
      const sent = t.sender === me;
      const amount = `${t.token.amount} ${t.token.symbol}`;
      return {
        id: `${t.hash}-${t.message_index}-${t.token.symbol}`,
        type: sent ? "send" : "receive",
        title: sent ? `Sent ${amount}` : `Received ${amount}`,
        network: "Onyx",
        time: ago(t.timestamp),
        status: t.status === "confirmed" ? "success" : t.status === "failed" ? "failed" : "pending",
        amount,
        fee: sent && t.gas_fee ? `${t.gas_fee.amount} ${t.gas_fee.symbol}` : "—", // the sender pays the fee
        hash: t.hash,
        from: t.sender,
        to: t.recipient,
        contract: "Native bank transfer",
      };
    });
    if (rows.length > 0) return rows;
  } catch (e) {
    // fall through: the balance call's 503 body can still carry the latest receipt
    await getTokens(me).catch(() => {});
    const reported = getReportedIncoming(me);
    if (reported) return [receiptRow(reported, me)];
    throw e;
  }

  await getTokens(me).catch(() => {});
  const reported = getReportedIncoming(me);
  return reported ? [receiptRow(reported, me)] : [];
}