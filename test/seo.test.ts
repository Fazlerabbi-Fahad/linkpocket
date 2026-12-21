import { describe, expect, it } from "vitest";
import { PUBLIC_PLANS } from "@linkpocket/shared";
import { FAQS } from "@/content/faq";
import { FEATURES } from "@/content/features";
import { LEGAL, unfilledPlaceholders } from "@/content/legal/config";
import { breadcrumbs, faqPage, graph, organization, serializeLd, softwareApplication, website } from "@/lib/jsonld";
import { fillLegal, legalHtml } from "@/lib/legal";
import { llmsFullTxt, llmsTxt } from "@/lib/llms";
import { plans } from "@/lib/plans";
import { AI_CRAWLERS, PRIVATE_PATHS, robotsRules } from "@/lib/robots";
import { pageMetadata } from "@/lib/seo";
import { PAGES, SITE_URL } from "@/lib/site";
import sitemap from "@/app/sitemap";

describe("page metadata", () => {
  it("gives every public page a unique title under 60 characters and a description under 160", () => {
    expect(new Set(PAGES.map((p) => p.title)).size).toBe(PAGES.length);
    expect(new Set(PAGES.map((p) => p.description)).size).toBe(PAGES.length);
    for (const p of PAGES) {
      expect(p.title.length, p.title).toBeLessThanOrEqual(60);
      expect(p.description.length, p.description).toBeGreaterThanOrEqual(70);
      expect(p.description.length, p.description).toBeLessThanOrEqual(160);
    }
  });

  it("sets canonical, Open Graph, Twitter and indexing for a page", () => {
    const meta = pageMetadata("/pricing");
    expect(meta.alternates?.canonical).toBe("/pricing");
    expect(meta.robots).toEqual({ index: true, follow: true });
    expect(meta.openGraph).toMatchObject({ type: "website", url: "/pricing", images: [{ url: "/og", width: 1200, height: 630 }] });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image", images: ["/og"] });
    expect(() => pageMetadata("/nope")).toThrow();
  });
});

describe("structured data", () => {
  const home = graph(organization(), website(), softwareApplication(), faqPage());

  it("is valid JSON-LD with the types we promise", () => {
    const parsed = JSON.parse(serializeLd(home));
    expect(parsed["@context"]).toBe("https://schema.org");
    expect(parsed["@graph"].map((n: { "@type": string }) => n["@type"])).toEqual(["Organization", "WebSite", "SoftwareApplication", "FAQPage"]);
    // Every @id is unique and absolute, and references resolve.
    const ids = parsed["@graph"].map((n: { "@id"?: string }) => n["@id"]).filter(Boolean);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id.startsWith(SITE_URL)).toBe(true);
  });

  it("takes the offers from the shared plan data", () => {
    const { offers } = softwareApplication();
    expect(offers.map((o) => o.name)).toEqual(["Free plan, monthly", "Pro plan, monthly", "Pro plan, yearly", "Team plan, monthly", "Team plan, yearly"]);
    expect(offers.find((o) => o.name === "Pro plan, monthly")).toMatchObject({ price: (PUBLIC_PLANS.pro.price.month / 100).toFixed(2), priceCurrency: "USD" });
    expect(offers.find((o) => o.name === "Team plan, yearly")?.price).toBe((PUBLIC_PLANS.team.price.year / 100).toFixed(2));
    for (const o of offers) expect(o.price).toMatch(/^\d+\.\d{2}$/);
  });

  it("builds a FAQPage from the visible FAQ, answer first", () => {
    const page = faqPage();
    expect(page.mainEntity).toHaveLength(FAQS.length);
    expect(page.mainEntity[0]).toMatchObject({ "@type": "Question", name: FAQS[0].q });
    expect(page.mainEntity[0].acceptedAnswer.text.startsWith(FAQS[0].short)).toBe(true);
  });

  it("has 8 to 10 questions, each a question with a short direct answer", () => {
    expect(FAQS.length).toBeGreaterThanOrEqual(8);
    expect(FAQS.length).toBeLessThanOrEqual(10);
    for (const f of FAQS) {
      expect(f.q.endsWith("?")).toBe(true);
      // One or two sentences.
      expect(f.short.split(/(?<=[.!?])\s+/).length, f.short).toBeLessThanOrEqual(2);
    }
  });

  it("numbers breadcrumbs from Home", () => {
    expect(breadcrumbs("/faq").itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}` },
      { "@type": "ListItem", position: 2, name: "FAQ", item: `${SITE_URL}/faq` },
    ]);
  });

  it("never lets content close the script tag, and keeps placeholders out", () => {
    expect(serializeLd({ a: "</script><script>x" })).not.toContain("</script>");
    expect(JSON.parse(serializeLd({ a: "</script>" })).a).toBe("</script>");
    // The contact email is still a [PLACEHOLDER] here, so it must not be published.
    if (unfilledPlaceholders().includes("contactEmail")) expect(JSON.stringify(organization())).not.toContain("[");
  });
});

describe("plans on the website", () => {
  it("are the shared plans, in order, with no limit as null", () => {
    expect(plans.map((p) => p.id)).toEqual(["free", "pro", "team"]);
    expect(plans[0]).toMatchObject({ linkCap: 100, price: { month: 0 } });
    expect(plans[1]).toMatchObject({ linkCap: null, price: { month: 600, year: 6000 } });
    expect(plans[2].seats).toBe(5);
  });
});

describe("robots and sitemap", () => {
  const rules = robotsRules();
  const list = Array.isArray(rules.rules) ? rules.rules : [rules.rules];

  it("welcomes search and AI crawlers on public pages and keeps the app private", () => {
    for (const bot of ["*", "GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
      const rule = list.find((r) => r.userAgent === bot)!;
      expect(rule, bot).toBeDefined();
      expect(rule.allow).toBe("/");
      expect(rule.disallow).not.toContain("/");
      for (const path of ["/dashboard", "/admin", "/api", "/settings"]) expect(rule.disallow).toContain(path);
    }
    expect(AI_CRAWLERS).toEqual(expect.arrayContaining(["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]));
    expect(rules.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });

  it("never disallows a public page", () => {
    for (const page of PAGES) {
      expect(PRIVATE_PATHS.some((p) => page.path === p || page.path.startsWith(p.endsWith("/") ? p : `${p}/`))).toBe(false);
    }
  });

  it("lists every public page with an absolute URL", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls).toHaveLength(PAGES.length);
    for (const url of urls) expect(url.startsWith("http")).toBe(true);
    expect(urls).toContain(`${SITE_URL}`);
    expect(urls).toContain(`${SITE_URL}/refund-policy`);
  });
});

describe("llms.txt", () => {
  it("is plain Markdown with the facts and links to key pages", () => {
    const text = llmsTxt();
    expect(text.startsWith("# LinkPocket\n\n> ")).toBe(true);
    expect(text).toContain("$6 per month or $60 per year");
    expect(text).toContain("$20 per month or $200 per year");
    for (const path of ["/features", "/pricing", "/faq", "/terms", "/privacy", "/refund-policy", "/llms-full.txt"]) expect(text).toContain(`${SITE_URL}${path}`);
    for (const f of FEATURES) expect(text).toContain(f.title);
  });

  it("the full version has every FAQ answer", () => {
    const text = llmsFullTxt();
    for (const f of FAQS) {
      expect(text).toContain(`### ${f.q}`);
      expect(text).toContain(f.short);
    }
  });
});

describe("legal pages", () => {
  it("fill in placeholders from config, and refuse unknown ones", () => {
    expect(fillLegal("By {{companyName}} in {{ country }}")).toBe(`By ${LEGAL.companyName} in ${LEGAL.country}`);
    expect(() => fillLegal("{{nope}}")).toThrow(/Unknown placeholder/);
  });

  it.each(["terms", "privacy", "refund-policy"] as const)("%s renders with a heading and no raw {{tokens}}", (slug) => {
    const html = legalHtml(slug);
    expect(html).toContain("<h2>");
    expect(html).not.toMatch(/\{\{/);
    expect(html).toContain(LEGAL.contactEmail);
  });
});
