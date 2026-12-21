import NextLink from "next/link";
import type { ReactNode } from "react";
import { breadcrumbs, graph } from "@/lib/jsonld";
import { LAST_UPDATED, formatLongDate, pageFor } from "@/lib/site";
import { JsonLd } from "./JsonLd";

/** The frame for every inner page: breadcrumb, the page's one h1, a last-updated date, and BreadcrumbList data. */
export function InnerPage({ path, title, intro, children, extraLd = [], wide }: { path: string; title: string; intro?: string; children: ReactNode; extraLd?: object[]; wide?: boolean }) {
  const page = pageFor(path);
  return (
    <div className={`mx-auto px-4 py-10 ${wide ? "max-w-6xl" : "max-w-3xl"}`}>
      <JsonLd data={graph(breadcrumbs(path), ...extraLd)} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex gap-2">
          <li>
            <NextLink href="/" className="hover:underline">Home</NextLink>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{page.label}</li>
        </ol>
      </nav>
      <h1 className="mt-4">{title}</h1>
      {intro && <p className="mt-3 text-lg text-muted-foreground">{intro}</p>}
      <p className="mt-2 text-sm text-muted-foreground">
        Last updated <time dateTime={LAST_UPDATED}>{formatLongDate(LAST_UPDATED)}</time>
      </p>
      <div className="mt-8 space-y-6">{children}</div>
    </div>
  );
}
