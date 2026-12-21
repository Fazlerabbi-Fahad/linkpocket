/** Facts used by every public page, the sitemap, llms.txt and the structured data. Keep them consistent. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const SITE_NAME = "LinkPocket";
export const SITE_TAGLINE = "Your links and AI life, organized";
export const SITE_DESCRIPTION =
  "LinkPocket is a bookmark manager that saves your links, articles and AI conversations from ChatGPT, Claude, Gemini and Perplexity in one searchable place.";
/** The date the public content was last reviewed (ISO). Shown on pages, in the sitemap and in llms.txt. Update it when you change copy. */
export const LAST_UPDATED = "2026-12-21";

export const formatLongDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });

export type PublicPage = { path: string; label: string; title: string; description: string; priority: number };

/** Every public page, in one place: the header, footer, sitemap and llms.txt are built from it. */
export const PAGES: PublicPage[] = [
  { path: "/", label: "Home", title: "LinkPocket: Your links and AI life, organized", description: "Save links and AI chats from ChatGPT, Claude, Gemini and Perplexity in one searchable bookmark manager. Free plan, no credit card.", priority: 1 },
  { path: "/features", label: "Features", title: "Features: bookmarks, AI chats, search | LinkPocket", description: "Collections, tags, full-text search, a read-later reader view, import and export, a browser extension, QR codes and an AI workspace.", priority: 0.9 },
  { path: "/pricing", label: "Pricing", title: "Pricing: Free, Pro and Team plans | LinkPocket", description: "Start free with 100 links. Go Pro for unlimited links at $6 a month, or Team for five seats at $20 a month. Cancel any time.", priority: 0.9 },
  { path: "/faq", label: "FAQ", title: "FAQ: how LinkPocket works | LinkPocket", description: "Straight answers about saving links and AI chats, privacy, import from Pocket or Chrome, the browser extension, plans and refunds.", priority: 0.8 },
  { path: "/about", label: "About", title: "About: why we built LinkPocket | LinkPocket", description: "Why LinkPocket exists: one calm place for the links you want to keep and the AI conversations you want to find again.", priority: 0.5 },
  { path: "/contact", label: "Contact", title: "Contact and support | LinkPocket", description: "Questions, billing help or privacy requests: how to reach the LinkPocket team by email.", priority: 0.5 },
  { path: "/terms", label: "Terms of Service", title: "Terms of Service | LinkPocket", description: "The rules for using LinkPocket: accounts, your content, acceptable use, paid plans, cancellation and liability.", priority: 0.3 },
  { path: "/privacy", label: "Privacy Policy", title: "Privacy Policy | LinkPocket", description: "What LinkPocket collects, why, who processes it, how long it is kept, and how to access or delete your data.", priority: 0.3 },
  { path: "/refund-policy", label: "Refund Policy", title: "Refund Policy | LinkPocket", description: "When and how you can get a refund for a LinkPocket Pro or Team subscription, and how to cancel.", priority: 0.3 },
  { path: "/login", label: "Log in", title: "Log in | LinkPocket", description: "Log in to your LinkPocket account to open your saved links, collections and AI conversations.", priority: 0.4 },
  { path: "/register", label: "Get started free", title: "Create a free account | LinkPocket", description: "Create a free LinkPocket account in a minute. Save up to 100 links and your AI chats, no credit card needed.", priority: 0.6 },
];

export const pageFor = (path: string) => {
  const page = PAGES.find((p) => p.path === path);
  if (!page) throw new Error(`Unknown public page ${path}`);
  return page;
};
