const WORD = /([\p{L}\p{N}]+)/u;

/**
 * A rough version of the stemming MongoDB applies, so that searching "running"
 * also marks "run". Highlighting is cosmetic; the server decides what matches.
 */
function stem(word: string) {
  let s = word.toLowerCase();
  const cut = s.replace(/(ing|ed|es|s)$/, "");
  if (cut.length >= 3) s = cut;
  s = s.replace(/([^aeiou])\1$/, "$1");
  return s.length > 3 ? s.replace(/e$/, "") : s;
}

/** Wraps the words matching the query in <mark>. With `snippet`, long text starts near the first match. */
export function Highlight({ text, query, snippet }: { text: string; query: string; snippet?: boolean }) {
  const terms = new Set(query.split(WORD).filter((_, i) => i % 2).map(stem));
  if (!terms.size) return text;

  // Splitting on a captured group puts the words at the odd positions.
  let parts = text.split(WORD);
  const matches = (i: number) => i % 2 === 1 && terms.has(stem(parts[i]));
  let prefix = "";

  if (snippet) {
    const first = parts.findIndex((_, i) => matches(i));
    const before = parts.slice(0, Math.max(first, 0)).join("");
    if (before.length > 80) {
      parts = ["", ...parts.slice(first)];
      prefix = `…${before.slice(-60)}`;
    }
  }

  return (
    <>
      {prefix}
      {parts.map((part, i) =>
        matches(i) ? (
          <mark key={i} className="rounded-sm bg-highlight text-highlight-foreground">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}
