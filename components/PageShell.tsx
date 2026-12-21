import NextLink from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "./theme/ThemeToggle";

/** The header shared by pages outside the library. */
export function PageShell({ children, wide, back = "/dashboard" }: { children: ReactNode; wide?: boolean; back?: string }) {
  return (
    <div className={`mx-auto p-4 ${wide ? "max-w-5xl" : "max-w-3xl"}`}>
      <header className="flex items-center justify-between gap-3 border-b border-border pb-4">
        <span className="font-semibold text-link">LinkPocket</span>
        <div className="flex items-center gap-3">
          <NextLink href={back} className="text-sm underline-offset-2 hover:underline">
            ← {back === "/dashboard" ? "Library" : "Back"}
          </NextLink>
          <ThemeToggle />
        </div>
      </header>
      <main className="space-y-6 py-6">{children}</main>
    </div>
  );
}
