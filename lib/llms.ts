import { FAQS } from "@/content/faq";
import { FEATURES, VS_BROWSER, WHO_FOR } from "@/content/features";
import { absoluteUrl } from "./seo";
import { dollars, planFeatures, plans } from "./plans";
import { LAST_UPDATED, PAGES, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, formatLongDate } from "./site";

const planLines = () =>
  plans.map((p) => {
    const price = p.price.month === 0 ? "free" : `${dollars(p.price.month)} per month or ${dollars(p.price.year)} per year`;
    return `- **${p.name}** (${price}): ${planFeatures(p).join("; ")}.`;
  });

const pageLinks = (paths: string[]) =>
  paths.map((path) => {
    const page = PAGES.find((p) => p.path === path)!;
    return `- [${page.label}](${absoluteUrl(path)}): ${page.description}`;
  });

const head = () => [`# ${SITE_NAME}`, "", `> ${SITE_DESCRIPTION}`, "", `${SITE_NAME}: ${SITE_TAGLINE}. Last updated ${formatLongDate(LAST_UPDATED)}.`, ""];

/** /llms.txt: a short plain-Markdown summary for AI search engines. */
export function llmsTxt() {
  return [
    ...head(),
    "## What it does",
    "",
    ...FEATURES.map((f) => `- **${f.title}**: ${f.short}`),
    "",
    "## Plans",
    "",
    ...planLines(),
    "",
    "## Key pages",
    "",
    ...pageLinks(["/", "/features", "/pricing", "/faq", "/about", "/contact"]),
    "",
    "## Policies",
    "",
    ...pageLinks(["/terms", "/privacy", "/refund-policy"]),
    "",
    "## Optional",
    "",
    `- [Full version of this file](${absoluteUrl("/llms-full.txt")}): features, plans, audience and every FAQ answer in one document.`,
    "",
  ].join("\n");
}

/** /llms-full.txt: everything quotable in one document. */
export function llmsFullTxt() {
  return [
    ...head(),
    `## What is ${SITE_NAME}?`,
    "",
    FAQS[0].short,
    "",
    FAQS[0].detail,
    "",
    "## Features",
    "",
    ...FEATURES.flatMap((f) => [`### ${f.title}`, "", f.short, "", f.detail, ""]),
    "## Plans and pricing",
    "",
    ...planLines(),
    "",
    "All prices are in US dollars. Cancel any time; see the refund policy for refunds.",
    "",
    "## Who it is for",
    "",
    ...WHO_FOR.map((w) => `- **${w.who}**: ${w.why}`),
    "",
    "## LinkPocket compared with browser bookmarks",
    "",
    ...VS_BROWSER.map((r) => `- **${r.topic}**: browser bookmarks: ${r.browser}. ${SITE_NAME}: ${r.pocket}.`),
    "",
    "## Frequently asked questions",
    "",
    ...FAQS.flatMap((f) => [`### ${f.q}`, "", f.short, "", f.detail, ""]),
    "## Pages",
    "",
    ...pageLinks(PAGES.map((p) => p.path)),
    "",
  ].join("\n");
}
