import type { Metadata } from "next";
import { InnerPage } from "@/components/marketing/InnerPage";
import { legalHtml } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/terms");

export default function Page() {
  return (
    <InnerPage path="/terms" title="Terms of Service">
      {/* Our own Markdown file (content/legal/terms.md), filled in with content/legal/config.ts. */}
      <div className="legal" dangerouslySetInnerHTML={{ __html: legalHtml("terms") }} />
    </InnerPage>
  );
}
