"use client";

import { useTheme } from "next-themes";
import { useCallback } from "react";
import type { Theme } from "@/lib/types";

/**
 * Applies a theme now, and saves it on the user so it follows them to other devices.
 * Saving is best effort: signed out (public pages) or offline, the choice still holds on this device.
 */
export function useThemeChoice() {
  const { theme, setTheme } = useTheme();
  const choose = useCallback(
    (next: Theme) => {
      setTheme(next);
      // Plain fetch: api() sends a signed-out visitor to the login page, which is wrong here.
      void fetch("/api/account/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: next }),
      }).catch(() => {});
    },
    [setTheme],
  );
  return { theme: (theme as Theme | undefined) ?? "system", choose };
}
