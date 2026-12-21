import type { Metadata } from "next";
import { InnerPage } from "@/components/marketing/InnerPage";
import { legalHtml } from "@/lib/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/privacy");

export default function Page() {
  return (
    <InnerPage path="/privacy" title="Privacy Policy">
      {/* Our own Markdown file (content/legal/privacy.md), filled in with content/legal/config.ts. */}
      <div className="legal" dangerouslySetInnerHTML={{ __html: legalHtml("privacy") }} />
    </InnerPage>
  );
}
