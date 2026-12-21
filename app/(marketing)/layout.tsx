import type { ReactNode } from "react";
import { Footer } from "@/components/marketing/Footer";
import { Header } from "@/components/marketing/Header";

/** Header and footer for every public marketing page. */
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-30 focus:rounded-md focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
