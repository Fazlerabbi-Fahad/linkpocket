import type { Metadata } from "next";
import { InnerPage } from "@/components/marketing/InnerPage";
import { legalHtml } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/refund-policy");

export default function Page() {
  return (
    <InnerPage path="/refund-policy" title="Refund Policy">
      {/* Our own Markdown file (content/legal/refund-policy.md), filled in with content/legal/config.ts. */}
      <div className="legal" dangerouslySetInnerHTML={{ __html: legalHtml("refund-policy") }} />
    </InnerPage>
  );
}
