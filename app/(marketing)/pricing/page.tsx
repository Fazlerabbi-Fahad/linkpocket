import type { Metadata } from "next";
import { PricingTable } from "@/components/billing/PricingTable";
import { InnerPage } from "@/components/marketing/InnerPage";
import { softwareApplication } from "@/lib/jsonld";
import { plans } from "@/lib/plans";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/pricing");

export default function PricingPage() {
  return (
    <InnerPage path="/pricing" title="Pricing" intro="Start free. Pay only when you need unlimited links, full-text search, the reader view or a team." extraLd={[softwareApplication()]} wide>
      <PricingTable plans={plans} />
    </InnerPage>
  );
}
