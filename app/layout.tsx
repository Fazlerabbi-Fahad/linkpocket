import { UpgradePrompt } from "@/components/billing/UpgradePrompt";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import "./globals.css";

const roboto = Roboto({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-roboto",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "LinkPocket", template: "%s | LinkPocket" },
  description: SITE_DESCRIPTION,
  // The app's own pages are private. Public pages turn indexing on in lib/seo.ts.
  robots: { index: false, follow: false },
  // Keeps the verification token in the URL from leaking to other sites.
  referrer: "same-origin",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: next-themes sets the class on <html> before the first paint, so it differs from the server's HTML.
    <html lang="en" className={roboto.variable} suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased">
        <ThemeProvider>
          {children}
          <UpgradePrompt />
        </ThemeProvider>
      </body>
    </html>
  );
}
