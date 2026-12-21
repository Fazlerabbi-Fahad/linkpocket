import { FAQS, type Faq } from "@/content/faq";
import { FEATURES } from "@/content/features";
import { LEGAL, isPlaceholder } from "@/content/legal/config";
import { absoluteUrl } from "./seo";
import { plans } from "./plans";
import { PAGES, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site";

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;
const APP_ID = `${SITE_URL}/#software`;

export const organization = () => ({
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/icon.svg`,
  description: SITE_DESCRIPTION,
  // Only once you have filled it in; a placeholder must never reach search engines.
  ...(!isPlaceholder(LEGAL.contactEmail) && { email: LEGAL.contactEmail, contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: LEGAL.contactEmail } }),
});

export const website = () => ({
  "@type": "WebSite",
  "@id": SITE_ID,
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: "en",
  publisher: { "@id": ORG_ID },
});

export const softwareApplication = () => ({
  "@type": "SoftwareApplication",
  "@id": APP_ID,
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Web, Google Chrome, Microsoft Edge",
  featureList: FEATURES.map((f) => f.title),
  publisher: { "@id": ORG_ID },
  // Straight from the shared plan data, so the structured data always matches the pricing table.
  offers: plans.flatMap((p) => [
    offer(`${p.name} plan, monthly`, p.price.month),
    ...(p.price.year > 0 ? [offer(`${p.name} plan, yearly`, p.price.year)] : []),
  ]),
});

function offer(name: string, cents: number) {
  return { "@type": "Offer", name, price: (cents / 100).toFixed(2), priceCurrency: "USD", url: absoluteUrl("/pricing"), availability: "https://schema.org/InStock" };
}

export const faqPage = (faqs: Faq[] = FAQS) => ({
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: `${f.short} ${f.detail}` } })),
});

export function breadcrumbs(path: string) {
  const page = PAGES.find((p) => p.path === path);
  const items = [{ name: "Home", url: absoluteUrl("/") }, ...(page && path !== "/" ? [{ name: page.label, url: absoluteUrl(path) }] : [])];
  return { "@type": "BreadcrumbList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })) };
}

export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });

/** JSON for a <script type="application/ld+json">. "<" is escaped so content can never close the tag. */
export const serializeLd = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
