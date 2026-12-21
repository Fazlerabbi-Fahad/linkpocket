"use client";

import { useState } from "react";

/** Pasted text, shown as text. */
export function OutputContent({ content }: { content: string }) {
  const [copied, setCopied] = useState(false);
  if (!content) return null;
  return (
    <details className="rounded-md bg-muted p-2 text-sm">
      <summary className="cursor-pointer font-medium">Output</summary>
      <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words font-sans">{content}</pre>
      <button
        onClick={() => navigator.clipboard.writeText(content).then(() => setCopied(true))}
        className="mt-2 text-xs font-medium text-link underline"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </details>
  );
}
