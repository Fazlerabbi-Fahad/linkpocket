import NextLink from "next/link";
import { ThemeToggle } from "../theme/ThemeToggle";
import { HeaderAuth } from "./HeaderAuth";
import { Logo } from "./Logo";

const NAV = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Logo />
        <nav aria-label="Main" className="ml-6 hidden items-center gap-5 text-sm font-medium md:flex">
          {NAV.map((item) => (
            <NextLink key={item.href} href={item.href} className="text-muted-foreground hover:text-foreground">
              {item.label}
            </NextLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <HeaderAuth />
          {/* No JavaScript needed for the phone menu. */}
          <details className="relative md:hidden">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-md border border-input bg-card" aria-label="Menu">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </summary>
            <nav aria-label="Menu" className="absolute right-0 mt-2 w-48 rounded-lg border border-border bg-card p-2 shadow-lg">
              {[...NAV, { href: "/register", label: "Get started free" }].map((item) => (
                <NextLink key={item.href} href={item.href} className="block rounded-md px-3 py-2 text-base hover:bg-muted">
                  {item.label}
                </NextLink>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
