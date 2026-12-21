import type { Metadata } from "next";
import NextLink from "next/link";
import { InnerPage } from "@/components/marketing/InnerPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/about");

export default function AboutPage() {
  return (
    <InnerPage path="/about" title="About LinkPocket" intro="LinkPocket is a bookmark manager for the links you want to keep and the AI conversations you want to find again.">
      <p>Browser bookmarks were built for a handful of favorites. Today we collect hundreds of articles, docs and references, and we have long conversations with AI assistants that hold some of our best thinking. Both end up scattered across tabs, folders and sidebars.</p>
      <h2>What we believe</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li><strong>Your data is yours.</strong> You can export every link to HTML, CSV or JSON at any time, on every plan.</li>
        <li><strong>Saving should be one click.</strong> Nothing is saved or sent until you decide to.</li>
        <li><strong>Privacy by default.</strong> No ads, no selling data, and the extension reads only the text you select.</li>
        <li><strong>Calm software.</strong> Fast, readable, and accessible in light and dark mode.</li>
      </ul>
      <h2>What LinkPocket is not</h2>
      <p>LinkPocket is an independent product. It is not affiliated with OpenAI, Anthropic, Google or Perplexity; it only keeps the links to your conversations with their services.</p>
      <p>
        Questions? <NextLink href="/contact" className="text-link underline">Get in touch</NextLink>.
      </p>
    </InnerPage>
  );
}
