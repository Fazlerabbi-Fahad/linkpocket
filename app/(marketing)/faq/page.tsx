import type { Metadata } from "next";
import { FAQS } from "@/content/faq";
import { FaqList } from "@/components/marketing/FaqList";
import { InnerPage } from "@/components/marketing/InnerPage";
import { faqPage } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/faq");

export default function FaqPage() {
  return (
    <InnerPage path="/faq" title="Frequently asked questions" intro="Short answers first, details after." extraLd={[faqPage()]} wide>
      <FaqList faqs={FAQS} headingLevel={2} />
    </InnerPage>
  );
}
