"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";
import type { Theme } from "@/lib/types";

/** Puts the user's saved theme on this device when a page loads for a signed-in user. */
export function ThemeSync({ theme }: { theme: Theme | null }) {
  const { setTheme } = useTheme();
  useEffect(() => {
    if (theme) setTheme(theme);
    // Only when the saved value changes: a pick made here is saved before any later load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);
  return null;
}
