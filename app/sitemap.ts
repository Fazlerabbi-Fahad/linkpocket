import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { LAST_UPDATED, PAGES } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((page) => ({
    url: absoluteUrl(page.path),
    lastModified: LAST_UPDATED,
    changeFrequency: page.path === "/" || page.path === "/pricing" ? "weekly" : "monthly",
    priority: page.priority,
  }));
}
