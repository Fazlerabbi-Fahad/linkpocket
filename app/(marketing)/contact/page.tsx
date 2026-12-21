import type { Metadata } from "next";
import { InnerPage } from "@/components/marketing/InnerPage";
import { LEGAL, isPlaceholder } from "@/content/legal/config";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/contact");

export default function ContactPage() {
  const email = LEGAL.contactEmail;
  return (
    <InnerPage path="/contact" title="Contact LinkPocket" intro="We read every message and usually reply within two business days.">
      <p>
        Email us at{" "}
        {isPlaceholder(email) ? <strong>{email}</strong> : <a href={`mailto:${email}`} className="font-medium text-link underline">{email}</a>}.
      </p>
      <h2>What to include</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li><strong>Billing or refunds:</strong> write from your account's email address and tell us which payment you mean.</li>
        <li><strong>Privacy requests:</strong> say whether you want to access, correct, export or delete your data.</li>
        <li><strong>Bugs:</strong> tell us what you did, what you expected, and your browser.</li>
      </ul>
      <p>
        {LEGAL.companyName}, {LEGAL.address}, {LEGAL.country}.
      </p>
    </InnerPage>
  );
}
