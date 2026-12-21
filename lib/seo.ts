import type { Metadata } from "next";
import { SITE_NAME, SITE_URL, pageFor } from "./site";

export const OG_IMAGE = { url: "/og", width: 1200, height: 630, alt: "LinkPocket: your links and AI life, organized" };

/** Title, description, canonical, Open Graph and Twitter tags for one public page. */
export function pageMetadata(path: string): Metadata {
  const { title, description } = pageFor(path);
  return {
    // "absolute" keeps the exact title; the root layout's template is for the app's own pages.
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: { index: true, follow: true },
    openGraph: { type: "website", siteName: SITE_NAME, title, description, url: path, locale: "en_US", images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}

export const absoluteUrl = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;
