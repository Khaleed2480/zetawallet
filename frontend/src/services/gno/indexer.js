import { getProvider } from "./rpc.js";

// Reads history from the public transaction indexer. Field names follow its GraphQL schema.
export async function queryIndexer(network, query, variables) {
  const res = await fetch(network.indexer, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`HTTP_${res.status}`);
  const body = await res.json();
  if (body.errors?.length) throw new Error(body.errors[0].message);
  return body.data;
}

// Older blocks make the search too slow, so history covers about the last 25 days.
const HISTORY_BLOCKS = 600_000;

const HISTORY = `query History($me: String!, $after: Int!) {
  getTransactions(
    where: { block_height: { gt: $after }, _or: [
      { messages: { route: { eq: "bank" }, value: { BankMsgSend: { from_address: { eq: $me } } } } }
      { messages: { route: { eq: "bank" }, value: { BankMsgSend: { to_address: { eq: $me } } } } }
      { messages: { route: { eq: "vm" }, value: { MsgCall: { caller: { eq: $me } } } } }
      { messages: { route: { eq: "vm" }, value: { MsgAddPackage: { creator: { eq: $me } } } } }
    ] }
    order: { heightAndIndex: DESC }
    limit: 40
  ) {
    hash success block_height memo
    gas_fee { amount denom }
    messages { value {
      __typename
      ... on BankMsgSend { from_address to_address amount }
      ... on MsgCall { caller send pkg_path func args }
      ... on MsgAddPackage { creator package { path } }
    } }
  }
}`;

const blockTimes = new Map();

export async function getHistory(network, address) {
  const after = recentStart(await getLatestHeight(network));
  const { getTransactions } = await queryIndexer(network, HISTORY, { me: address, after });
  const rows = (getTransactions ?? []).filter((tx) =>
    tx.messages.some(({ value: v }) => [v.from_address, v.to_address, v.caller, v.creator].includes(address))
  );
  // The node answers block times much faster than the indexer does. They never change, so keep them.
  const missing = [...new Set(rows.map((tx) => tx.block_height))].filter((height) => !blockTimes.has(`${network.id} ${height}`));
  const provider = missing.length ? await getProvider(network).catch(() => null) : null;
  await Promise.all(
    missing.map(async (height) => {
      const block = await provider?.getBlock(height).catch(() => null);
      const time = block?.block?.header?.time;
      if (time) blockTimes.set(`${network.id} ${height}`, time);
    })
  );
  return rows.map((tx) => ({ ...tx, time: blockTimes.get(`${network.id} ${tx.block_height}`) ?? null }));
}

const APPROVES = `query Approves($me: String!, $after: Int!, $before: Int!) {
  getTransactions(
    where: { success: { eq: true }, block_height: { gt: $after, lt: $before }, messages: { route: { eq: "vm" }, value: { MsgCall: { caller: { eq: $me }, func: { eq: "Approve" } } } } }
    order: { heightAndIndex: DESC }
    limit: 200
  ) { block_height messages { value { __typename ... on MsgCall { caller pkg_path func args } } } }
}`;

export const getLatestHeight = async (network) => (await queryIndexer(network, "{ latestBlockHeight }")).latestBlockHeight;
const recentStart = (latest) => Math.max(0, latest - HISTORY_BLOCKS);

// Every token and spender pair this account approved directly, after one block and up to another.
export async function getApprovalCalls(network, address, after, upTo) {
  const { getTransactions } = await queryIndexer(network, APPROVES, { me: address, after, before: upTo + 1 });
  const pairs = new Map();
  for (const tx of getTransactions ?? []) {
    for (const { value } of tx.messages) {
      if (value.__typename !== "MsgCall" || value.caller !== address || value.func !== "Approve") continue;
      const args = value.args ?? [];
      if (args.length < 2 || args.length > 3) continue;
      const [spender] = args.slice(-2);
      const extra = args.slice(0, -2);
      const id = [value.pkg_path, ...extra, spender].join(" ");
      if (!pairs.has(id)) pairs.set(id, { id, pkgPath: value.pkg_path, extra, spender, height: tx.block_height });
    }
  }
  return [...pairs.values()];
}

const RECENT = `query Recent($after: Int!) {
  getTransactions(
    where: { success: { eq: true }, block_height: { gt: $after }, messages: { route: { eq: "vm" }, typeUrl: { eq: "exec" } } }
    order: { heightAndIndex: DESC }
    limit: 400
  ) { messages { value { ... on MsgCall { caller pkg_path } } } }
}`;

// Community apps used lately, by how many different people called them.
export async function getBusyApps(network) {
  const { latestBlockHeight } = await queryIndexer(network, "{ latestBlockHeight }");
  const { getTransactions } = await queryIndexer(network, RECENT, { after: Math.max(0, latestBlockHeight - 60_000) });
  const users = new Map();
  for (const tx of getTransactions ?? []) {
    for (const { value } of tx.messages) {
      if (!value.pkg_path || /^gno\.land\/r\/(gnoswap|gnoland|sys|gov)\//.test(value.pkg_path)) continue;
      users.set(value.pkg_path, (users.get(value.pkg_path) ?? new Set()).add(value.caller));
    }
  }
  return [...users]
    .map(([path, set]) => ({ path, users: set.size, name: path.split("/").filter((p) => !/^v\d+$/.test(p)).at(-1) }))
    .sort((a, b) => b.users - a.users)
    .slice(0, 12);
}
