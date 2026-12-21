import type { Faq } from "@/content/faq";

/** The direct answer comes first, in bold, so it can be read out or lifted as a snippet; the detail follows. */
export function FaqList({ faqs, headingLevel = 3 }: { faqs: Faq[]; headingLevel?: 2 | 3 }) {
  const Heading = `h${headingLevel}` as "h2" | "h3";
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {faqs.map((f) => (
        <article key={f.q} className="rounded-xl border border-border bg-card p-5">
          <Heading className="text-xl">{f.q}</Heading>
          <p className="mt-2 font-medium">{f.short}</p>
          <p className="mt-2 text-muted-foreground">{f.detail}</p>
        </article>
      ))}
    </div>
  );
}
