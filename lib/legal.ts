import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { LEGAL, isPlaceholder, type LegalKey } from "@/content/legal/config";

export type LegalSlug = "terms" | "privacy" | "refund-policy";

/** Replaces {{name}} with the values in content/legal/config.ts. An unknown name stops the build. */
export function fillLegal(markdown: string): string {
  return markdown.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => {
    if (!Object.hasOwn(LEGAL, key)) throw new Error(`Unknown placeholder {{${key}}} in a legal page; add it to content/legal/config.ts`);
    return LEGAL[key as LegalKey];
  });
}

/** Reads content/legal/<slug>.md and returns HTML. The files are ours, so the HTML is trusted. */
export function legalHtml(slug: LegalSlug): string {
  const file = path.join(process.cwd(), "content", "legal", `${slug}.md`);
  const filled = fillLegal(fs.readFileSync(file, "utf8"));
  const left = Object.entries(LEGAL).filter(([, v]) => isPlaceholder(v)).map(([k]) => k);
  if (left.length) console.warn(`[legal] ${slug}: placeholders not filled in yet: ${left.join(", ")} (content/legal/config.ts)`);
  return marked.parse(filled, { async: false });
}
