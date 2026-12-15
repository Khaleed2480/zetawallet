const SAFE_LINK = /^(https?:\/\/|mailto:)/i;

function inline(text) {
  const out = [];
  const re = /(\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let m;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[2]) out.push(<strong key={i++}>{m[2]}</strong>);
    else if (m[3]) out.push(<code key={i++} className="rounded bg-elevated px-1 font-mono text-[0.9em]">{m[3]}</code>);
    else if (m[4]) out.push(<em key={i++}>{m[4]}</em>);
    else if (SAFE_LINK.test(m[6])) {
      out.push(
        <a key={i++} href={m[6]} target="_blank" rel="noopener noreferrer" className="text-accent underline">
          {m[5]}
        </a>
      );
    } else out.push(m[5]);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

// A small, safe Markdown subset: paragraphs, bold, italic, code, links, lists, headings.
// Everything is rendered as React elements, so raw HTML is never inserted.
export default function Markdown({ text }) {
  const blocks = [];
  let para = [];
  let list = null;

  const flushPara = () => {
    if (para.length) blocks.push({ type: "p", lines: para });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };

  for (const raw of String(text ?? "").split("\n")) {
    const item = raw.match(/^\s*([-*]|\d+\.)\s+(.*)$/);
    const heading = raw.match(/^#{1,6}\s+(.*)$/);
    if (item) {
      flushPara();
      const ordered = /\d/.test(item[1]);
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { type: "list", ordered, items: [] };
      }
      list.items.push(item[2]);
    } else if (heading) {
      flushPara();
      flushList();
      blocks.push({ type: "h", text: heading[1] });
    } else if (!raw.trim()) {
      flushPara();
      flushList();
    } else {
      flushList();
      para.push(raw);
    }
  }
  flushPara();
  flushList();

  return (
    <div className="space-y-2">
      {blocks.map((b, i) => {
        if (b.type === "h") return <p key={i} className="font-semibold">{inline(b.text)}</p>;
        if (b.type === "list") {
          const Tag = b.ordered ? "ol" : "ul";
          return (
            <Tag key={i} className={`space-y-1 pl-5 ${b.ordered ? "list-decimal" : "list-disc"}`}>
              {b.items.map((t, j) => <li key={j}>{inline(t)}</li>)}
            </Tag>
          );
        }
        return (
          <p key={i}>
            {b.lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {inline(l)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}