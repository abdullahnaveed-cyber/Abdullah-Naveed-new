import type { ReactNode } from "react";
import { slugify } from "@/lib/slug";

// Posts from the admin and the blog agent are plain Markdown, not MDX. Rendering them here means a stray
// "{" or "<" in the text can never break the page. Supports ## and ### headings, bullet and numbered
// lists, **bold**, *italic*, `code` and [links](https://...). Everything is output as React text, never raw HTML.
const SAFE_LINK = /^(https?:\/\/|\/|#|mailto:)/i;

function inline(text: string, base: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let i = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const key = `${base}-${i++}`;
    if (t.startsWith("**")) out.push(<strong key={key}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith("`")) out.push(<code key={key}>{t.slice(1, -1)}</code>);
    else if (t.startsWith("*")) out.push(<em key={key}>{t.slice(1, -1)}</em>);
    else {
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(t);
      if (link && SAFE_LINK.test(link[2])) out.push(<a key={key} href={link[2]}>{link[1]}</a>);
      else out.push(link ? link[1] : t);
    }
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type ListState = { ordered: boolean; items: string[] };

export function PlainMarkdown({ source }: { source: string }) {
  const nodes: ReactNode[] = [];
  const state: { para: string[]; list: ListState | null } = { para: [], list: null };

  const flushPara = () => {
    if (!state.para.length) return;
    const key = `p${nodes.length}`;
    nodes.push(<p key={key}>{inline(state.para.join(" "), key)}</p>);
    state.para = [];
  };
  const flushList = () => {
    const list = state.list;
    if (!list) return;
    const key = `l${nodes.length}`;
    const items = list.items.map((t, j) => <li key={j}>{inline(t, `${key}-${j}`)}</li>);
    nodes.push(list.ordered ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>);
    state.list = null;
  };
  const addItem = (ordered: boolean, text: string) => {
    flushPara();
    if (!state.list || state.list.ordered !== ordered) {
      flushList();
      state.list = { ordered, items: [] };
    }
    state.list.items.push(text);
  };

  for (const raw of source.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    if (!line.trim()) { flushPara(); flushList(); continue; }
    let m: RegExpExecArray | null;
    if ((m = /^(#{2,3})\s+(.+)$/.exec(line))) {
      flushPara(); flushList();
      const text = m[2].trim();
      const key = `h${nodes.length}`;
      nodes.push(m[1].length === 2 ? <h2 key={key} id={slugify(text)}>{inline(text, key)}</h2> : <h3 key={key} id={slugify(text)}>{inline(text, key)}</h3>);
    } else if ((m = /^\s*[-*]\s+(.+)$/.exec(line))) addItem(false, m[1]);
    else if ((m = /^\s*\d+[.)]\s+(.+)$/.exec(line))) addItem(true, m[1]);
    else { flushList(); state.para.push(line.trim()); }
  }
  flushPara(); flushList();
  return <>{nodes}</>;
}
