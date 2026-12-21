import type { Metadata } from "next";
import NextLink from "next/link";
import { FEATURES } from "@/content/features";
import { FeatureIcon } from "@/components/marketing/FeatureIcon";
import { InnerPage } from "@/components/marketing/InnerPage";
import { primary } from "@/components/library/styles";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/features");

export default function FeaturesPage() {
  return (
    <InnerPage path="/features" title="LinkPocket features" intro="Everything LinkPocket does, from saving a link to finding it again a year later." wide>
      <div className="grid gap-4 md:grid-cols-2">
        {FEATURES.map((f) => (
          <section key={f.id} id={f.id} aria-labelledby={`${f.id}-h`} className="rounded-xl border border-border bg-card p-6">
            <FeatureIcon name={f.icon} />
            <h2 id={`${f.id}-h`} className="mt-3 text-xl">{f.title}</h2>
            <p className="mt-2 font-medium">{f.short}</p>
            <p className="mt-2 text-muted-foreground">{f.detail}</p>
          </section>
        ))}
      </div>
      <p>
        <NextLink href="/register" className={`${primary} inline-block px-5 py-3 text-base`}>Get started free</NextLink>
      </p>
    </InnerPage>
  );
}
