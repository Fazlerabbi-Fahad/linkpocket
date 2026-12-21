"use client";

import { ThemeProvider as NextThemes } from "next-themes";
import type { ReactNode } from "react";

/** The "class" strategy puts .dark on <html>; the choice is kept in localStorage. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemes attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange storageKey="linkpocket-theme">
      {children}
    </NextThemes>
  );
}
