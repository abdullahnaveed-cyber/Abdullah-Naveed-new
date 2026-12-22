// Turns the simple text from Site settings into headings, paragraphs and bullet points.
export function LegalText({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((b, i) => {
        // A block may start with "## Heading" followed by body lines in the same
        // block; the heading is only the first line, the rest is a paragraph.
        if (b.startsWith("## ")) {
          const [head, ...rest] = b.split("\n");
          const body = rest.join("\n").trim();
          return (
            <div key={i}>
              <h2>{head.slice(3).trim()}</h2>
              {body && <p>{body}</p>}
            </div>
          );
        }
        const lines = b.split("\n");
        if (lines.every((l) => l.startsWith("- "))) {
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>;
        }
        return <p key={i}>{b}</p>;
      })}
    </>
  );
}
