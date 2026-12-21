import type { MetadataRoute } from "next";
import { SITE_URL } from "./site";

/** The signed-in app and the API are never for crawlers. */
export const PRIVATE_PATHS = ["/dashboard", "/admin", "/api", "/settings", "/ai/", "/read/", "/team/", "/billing/", "/extension/", "/set-password", "/verify-email"];

/** Search engines and the crawlers behind AI search and assistants. All are welcome on public pages. */
export const AI_CRAWLERS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended"];

export function robotsRules(): MetadataRoute.Robots {
  return {
    rules: ["*", ...AI_CRAWLERS].map((userAgent) => ({ userAgent, allow: "/", disallow: PRIVATE_PATHS })),
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
