import NextLink from "next/link";
import { LEGAL, isPlaceholder } from "@/content/legal/config";
import { SITE_NAME } from "@/lib/site";
import { Logo } from "./Logo";

const COLUMNS = [
  { title: "Product", links: [["/features", "Features"], ["/pricing", "Pricing"], ["/faq", "FAQ"]] },
  { title: "Company", links: [["/about", "About"], ["/contact", "Contact"]] },
  { title: "Legal", links: [["/terms", "Terms of Service"], ["/privacy", "Privacy Policy"], ["/refund-policy", "Refund Policy"]] },
  { title: "Account", links: [["/login", "Log in"], ["/register", "Get started free"]] },
];

export function Footer() {
  const owner = isPlaceholder(LEGAL.companyName) ? SITE_NAME : LEGAL.companyName;
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Logo />
            <p className="mt-3 text-sm text-muted-foreground">Your links and AI life, organized.</p>
          </div>
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-sm font-medium">{col.title}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {col.links.map(([href, label]) => (
                  <li key={href}>
                    <NextLink href={href} className="text-muted-foreground hover:text-foreground hover:underline">
                      {label}
                    </NextLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 border-t border-border pt-6 text-sm text-muted-foreground">
          © {new Date().getFullYear()} {owner}. {SITE_NAME} is not affiliated with OpenAI, Anthropic, Google or Perplexity.
        </p>
      </div>
    </footer>
  );
}
