// Runs the guard realm's own source inside a live node's Gno VM, as read only queries.
// The node cannot run unpublished packages, so functions are rewritten as closures and
// standard library calls use small stand ins. Nothing is signed, sent or published.
// Usage: node scripts/check-guard.mjs [rpcUrl]
import { readFileSync } from "node:fs";

const rpc = process.argv[2] ?? "https://rpc.onyx.testnets.gno.land:443";
const HOST = "gno.land/p/nt/avl/v0"; // the query runs here so it uses the real avl tree
const read = (name) => readFileSync(new URL(`../contracts/guard/${name}`, import.meta.url), "utf8");

const standIns = `
type builder struct { text string; WriteString func(string); WriteRune func(rune); String func() string }
newBuilder := func() *builder { b := &builder{}; b.WriteString = func(s string) { b.text += s }; b.WriteRune = func(r rune) { b.text += string(r) }; b.String = func() string { return b.text }; return b }
hasPrefix := func(s, p string) bool { return len(s) >= len(p) && s[:len(p)] == p }
contains := func(s, p string) bool { for i := 0; i+len(p) <= len(s); i++ { if s[i:i+len(p)] == p { return true } }; return false }
trimPrefix := func(s, p string) string { if hasPrefix(s, p) { return s[len(p):] }; return s }
trimSpace := func(s string) string { for len(s) > 0 && s[0] == ' ' { s = s[1:] }; for len(s) > 0 && s[len(s)-1] == ' ' { s = s[:len(s)-1] }; return s }
containsRune := func(s string, r rune) bool { for _, c := range s { if c == r { return true } }; return false }
formatInt := func(n int64, base int) string { if n == 0 { return "0" }; s := ""; neg := n < 0; if neg { n = -n }; for n > 0 { s = string(rune('0'+n%10)) + s; n /= 10 }; if neg { return "-" + s }; return s }
itoa := func(n int) string { return formatInt(int64(n), 10) }
formatBool := func(b bool) string { if b { return "true" }; return "false" }
atoi := func(s string) (int, any) { if s == "" { return 0, "bad" }; n := 0; for _, c := range s { if c < '0' || c > '9' { return 0, "bad" }; n = n*10 + int(c-'0') }; return n, nil }
emit := func(args ...string) {}
caller := address("g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5")
_, _, _, _, _, _, _, _, _, _, _ = newBuilder, contains, trimPrefix, trimSpace, containsRune, itoa, formatBool, atoi, emit, caller, hasPrefix
`;

function closures() {
  let source = [read("guard.gno"), read("render.gno")].join("\n");
  source = source
    .replace(/^package guard$/gm, "")
    .replace(/^import \([\s\S]*?^\)/gm, "")
    .replace(/^func init\(cur realm\) \{[\s\S]*?^\}/m, "")
    .replace(/^func \(r \*Record\) count\(/m, "func count(r *Record, ")
    .replace(/\b(rec)\.count\(/g, "count($1, ")
    .replace(/\(cur realm(?:, )?/g, "(")
    .replaceAll("runtime.AssertOriginCall()", "")
    .replaceAll("cur.Previous().Address()", "caller")
    .replaceAll("runtime.ChainHeight()", "int64(1)")
    .replaceAll("chain.Emit(", "emit(")
    .replaceAll("avl.Tree", "Tree")
    .replaceAll("var b strings.Builder", "b := newBuilder()")
    .replace(/strings\.(HasPrefix|TrimPrefix|TrimSpace|ContainsRune)/g, (_, n) => n[0].toLowerCase() + n.slice(1))
    .replace(/strconv\.(Itoa|Atoi|FormatInt|FormatBool)/g, (_, n) => n[0].toLowerCase() + n.slice(1));
  const left = source.replace(/\/\/.*$/gm, "").match(/\b(strings|strconv|runtime|chain|avl)\.\w+/);
  if (left) throw new Error(`No stand in for ${left[0]}`);

  const declarations = [];
  source = source.replace(/^func (\w+)(\(.*\)(?: [\w*]+)?) \{$/gm, (_, name, signature) => {
    declarations.push(`var ${name} func${signature}`, `_ = ${name}`);
    return `${name} = func${signature} {`;
  });
  const firstFunction = source.search(/^\w+ = func/m);
  return `${source.slice(0, firstFunction)}\n${declarations.join("\n")}\n${source.slice(firstFunction)}`;
}

const program = closures();

async function fetchWithRetry(options) {
  for (let left = 4; ; left -= 1) {
    try {
      return await fetch(rpc, options);
    } catch (error) {
      if (left === 0) throw error;
    }
  }
}

async function run(body) {
  const code = `func() string {\n${standIns}\n${program}\n${body}\nreturn "done"\n}()`;
  const response = await fetchWithRetry({
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "abci_query", params: { path: "vm/qeval", data: Buffer.from(`${HOST}.${code}`).toString("base64"), height: "0", prove: false } }),
  });
  const base = (await response.json()).result.response.ResponseBase;
  return base.Data ? Buffer.from(base.Data, "base64").toString() : `ERROR ${base.Log}`;
}

const want = (expression, name) => `if !(${expression}) { panic("CHECK ${name}") }\n`;
const A = 'const_a := "gno.land/r/demo/app"\n_ = const_a\nbob := address("g1hy6zry03hg5d8le9s2w4fxme6236hkgd928dun")\n_ = bob\n';

const passes = {
  "notes are counted and replaced per author": `
Warn(const_a, "Took my tokens")
setNote(bob, const_a, "Works well", false)
${want('Status(const_a) == "1,1"', "count")}
Vouch(const_a, "Fixed now")
${want('Status(const_a) == "0,2"', "replace")}`,
  "withdrawing removes only your own note": `
Warn(const_a, "x")
setNote(bob, const_a, "y", true)
Withdraw(const_a)
${want('Status(const_a) == "1,0"', "withdraw")}`,
  "the last withdrawn note removes the target": `
Warn(const_a, "x")
Withdraw(const_a)
${want("records.Size() == 0", "cleanup")}`,
  "rules are stored, read and cleared": `
${want('RulesOf(caller.String()) == ""', "empty")}
SetRules(5000000, true)
${want('RulesOf(caller.String()) == "5000000,true"', "stored")}
${want('RulesOf(bob.String()) == ""', "other")}
ClearRules()
${want('RulesOf(caller.String()) == ""', "cleared")}`,
  "pages render notes without markup": `
Warn(const_a, "See [this](http://x)")
${want('contains(Render(const_a), "**Warning**")', "kind")}
${want('!contains(Render(const_a), "](http")', "markup")}
${want('contains(Render(""), const_a)', "home")}
${want('contains(Render("page/0"), "Not found")', "page")}`,
  "addresses are valid targets": `
Warn(bob.String(), "Scam")
${want('Status(bob.String()) == "1,0"', "address")}`,
};
const rejects = {
  "a website target": ['Warn("https://x.com", "bad")', "target must be"],
  "markup in a target": ['Warn("gno.land/r/a](x", "bad")', "invalid character"],
  "a broken address": ['Warn("g1abc", "bad")', "target must be"],
  "an empty reason": ['Warn(const_a, "  ")', "reason must be"],
  "a negative limit": ["SetRules(-1, true)", "cannot be negative"],
  "withdrawing nothing": ["Withdraw(const_a)", "no notes for this target"],
  "withdrawing someone else's note": ['setNote(bob, const_a, "x", true)\nWithdraw(const_a)', "you have no note"],
  "a wrong expectation, proving these checks can fail": [want('Status(const_a) == "9,9"', "control"), "CHECK control"],
};

let failed = 0;
const report = (ok, name, output) => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `\n${output.slice(0, 900)}`}`);
};
for (const [name, body] of Object.entries(passes)) {
  const output = await run(A + body);
  report(output.startsWith('("done" string)'), name, output);
}
for (const [name, [body, expected]] of Object.entries(rejects)) {
  const output = await run(A + body);
  report(output.startsWith("ERROR") && output.includes(expected), `rejects ${name}`, output);
}
process.exitCode = failed ? 1 : 0;
