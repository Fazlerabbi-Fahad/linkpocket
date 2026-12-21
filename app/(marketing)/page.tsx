import type { Metadata } from "next";
import Image from "next/image";
import NextLink from "next/link";
import { FAQS } from "@/content/faq";
import { FEATURES, VS_BROWSER, WHO_FOR } from "@/content/features";
import { PricingTable } from "@/components/billing/PricingTable";
import { FaqList } from "@/components/marketing/FaqList";
import { FeatureIcon } from "@/components/marketing/FeatureIcon";
import { JsonLd } from "@/components/marketing/JsonLd";
import { faqPage, graph, organization, softwareApplication, website } from "@/lib/jsonld";
import { plans } from "@/lib/plans";
import { pageMetadata } from "@/lib/seo";
import { LAST_UPDATED, SITE_TAGLINE, formatLongDate } from "@/lib/site";
import { primary, secondary } from "@/components/library/styles";

export const metadata: Metadata = pageMetadata("/");

const cta = `${primary} px-5 py-3 text-base`;
const section = "mx-auto max-w-6xl px-4 py-14 sm:py-16";

const STEPS = [
  { title: "Save", text: "Paste a link or click the browser extension. LinkPocket fetches the title, icon and preview, and recognizes AI chats automatically." },
  { title: "Organize", text: "File it in a collection, add tags and a note. Mark articles to read later and group AI conversations into projects." },
  { title: "Find", text: "Search, filter by tag or platform, open the reader view, or scan a QR code to continue on your phone." },
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={graph(organization(), website(), softwareApplication(), faqPage())} />

      <section aria-labelledby="hero" className="border-b border-border bg-gradient-to-b from-accent/60 to-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:py-16 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 id="hero">{SITE_TAGLINE}</h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Save web links and your ChatGPT, Claude, Gemini and Perplexity conversations in one calm, searchable place. Organize with collections and tags, read articles distraction-free, and find anything in seconds.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <NextLink href="/register" className={cta}>Get started free</NextLink>
              <NextLink href="#how-it-works" className={`${secondary} px-5 py-3 text-base`}>See how it works</NextLink>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">Free plan with 100 links. No credit card needed.</p>
          </div>
          <div>
            <Image src="/images/app-preview-light.svg" alt="The LinkPocket library: a sidebar of collections and AI workspace, a grid of saved links with tags, and a panel of saved ChatGPT, Claude, Gemini and Perplexity conversations" width={1200} height={760} loading="eager" unoptimized className="h-auto w-full rounded-xl border border-border shadow-lg dark:hidden" />
            <Image src="/images/app-preview-dark.svg" alt="The LinkPocket library in dark mode: collections, saved links with tags, and saved AI conversations" width={1200} height={760} loading="eager" unoptimized className="hidden h-auto w-full rounded-xl border border-border shadow-lg dark:block" />
          </div>
        </div>
      </section>

      <section aria-labelledby="what-is" className={section}>
        <h2 id="what-is">What is LinkPocket?</h2>
        <p className="mt-3 max-w-3xl text-lg">
          <strong>LinkPocket is a bookmark manager for web links and AI conversations.</strong> It saves pages from any browser, plus your ChatGPT, Claude, Gemini and Perplexity chats, and lets you organize them with collections and tags, search them, and read articles in a clean reader view. It runs in the browser and as an extension for Chrome and Edge, with a free plan.
        </p>
      </section>

      <section aria-labelledby="problem" className="border-y border-border bg-muted/40">
        <div className={`${section} grid gap-8 md:grid-cols-2`}>
          <div>
            <h2 id="problem">Your best links are scattered</h2>
            <p className="mt-3 text-muted-foreground">
              Useful pages end up in browser bookmarks you never open, in tabs you are afraid to close, and in AI chats you cannot find again. A great answer from ChatGPT last month is gone in a long sidebar of untitled conversations.
            </p>
          </div>
          <div>
            <h2>One pocket for all of it</h2>
            <p className="mt-3 text-muted-foreground">
              LinkPocket keeps links and AI conversations side by side, labeled and searchable. Save in a click, sort in seconds, and come back to exactly what you need, on any device.
            </p>
          </div>
        </div>
      </section>

      <section id="features" aria-labelledby="features-h" className={section}>
        <h2 id="features-h">Everything you need to keep what you find</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f.id} className="rounded-xl border border-border bg-card p-5">
              <FeatureIcon name={f.icon} />
              <h3 className="mt-3 text-xl">{f.title}</h3>
              <p className="mt-2 text-muted-foreground">{f.short}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6">
          <NextLink href="/features" className="font-medium text-link hover:underline">See all features →</NextLink>
        </p>
      </section>

      <section id="how-it-works" aria-labelledby="how" className="border-y border-border bg-muted/40">
        <div className={section}>
          <h2 id="how">How it works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-xl border border-border bg-card p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground" aria-hidden="true">{i + 1}</span>
                <h3 className="mt-3 text-xl">{s.title}</h3>
                <p className="mt-2 text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="who" className={section}>
        <h2 id="who">Who LinkPocket is for</h2>
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {WHO_FOR.map((w) => (
            <li key={w.who} className="rounded-xl border border-border bg-card p-4">
              <strong>{w.who}.</strong> <span className="text-muted-foreground">{w.why}</span>
            </li>
          ))}
        </ul>
        <h3 className="mt-10 text-xl">LinkPocket and browser bookmarks</h3>
        <p className="mt-2 text-muted-foreground">Browser bookmarks are fine for a handful of favorites. LinkPocket is for when you have hundreds of links, and AI chats you want to find again.</p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">&nbsp;</th>
                <th scope="col" className="px-4 py-3 font-medium">Browser bookmarks</th>
                <th scope="col" className="px-4 py-3 font-medium">LinkPocket</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {VS_BROWSER.map((r) => (
                <tr key={r.topic}>
                  <th scope="row" className="px-4 py-3 font-medium">{r.topic}</th>
                  <td className="px-4 py-3 text-muted-foreground">{r.browser}</td>
                  <td className="px-4 py-3">{r.pocket}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="pricing" aria-labelledby="pricing-h" className="border-y border-border bg-muted/40">
        <div className={section}>
          <h2 id="pricing-h" className="text-center">Simple pricing</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">Start free. Upgrade when you outgrow {plans[0].linkCap} links.</p>
          <div className="mt-8">
            <PricingTable plans={plans} />
          </div>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-h" className={section}>
        <h2 id="faq-h">Frequently asked questions</h2>
        <div className="mt-6">
          <FaqList faqs={FAQS} />
        </div>
        <p className="mt-6">
          <NextLink href="/faq" className="font-medium text-link hover:underline">Read the full FAQ →</NextLink>
        </p>
      </section>

      <section aria-labelledby="final" className="border-t border-border bg-accent/60">
        <div className="mx-auto max-w-3xl px-4 py-14 text-center">
          <h2 id="final">Put your links and AI chats in one pocket</h2>
          <p className="mt-3 text-lg text-muted-foreground">Create a free account in a minute. No credit card.</p>
          <div className="mt-6 flex justify-center gap-3">
            <NextLink href="/register" className={cta}>Get started free</NextLink>
            <NextLink href="/login" className={`${secondary} px-5 py-3 text-base`}>Log in</NextLink>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">Last updated <time dateTime={LAST_UPDATED}>{formatLongDate(LAST_UPDATED)}</time></p>
        </div>
      </section>
    </>
  );
}
