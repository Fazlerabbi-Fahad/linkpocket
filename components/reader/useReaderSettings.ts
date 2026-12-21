"use client";

import { useEffect, useState } from "react";

const SIZES = ["1rem", "1.125rem", "1.25rem", "1.4rem", "1.6rem"];
const KEY = "linkpocket-reader";

const button = "rounded-md border border-current/25 px-2.5 py-1 disabled:opacity-40";

// "auto" follows the app's theme. The others are fixed reading modes, so they carry their own colours.
export const THEMES = {
  auto: { page: "bg-background text-foreground", button },
  light: { page: "bg-[#ffffff] text-[#0f172a]", button },
  sepia: { page: "bg-[#f4ecd8] text-[#43382a]", button },
  dark: { page: "bg-[#0f172a] text-[#e2e8f0]", button },
};

type Settings = { size: number; theme: keyof typeof THEMES };

const DEFAULTS: Settings = { size: 1, theme: "auto" };

/** Remembered in this browser. */
export function useReaderSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);

  // Read after mounting, so the server and first client render agree.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      setSettings({
        size: SIZES[saved.size] ? saved.size : DEFAULTS.size,
        theme: Object.hasOwn(THEMES, saved.theme) ? saved.theme : DEFAULTS.theme,
      });
    } catch {
      // Storage blocked or corrupted: keep the defaults.
    }
  }, []);

  function update(changes: Partial<Settings>) {
    const next = { ...settings, ...changes };
    setSettings(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Not remembered, but still applied.
    }
  }

  return { settings, sizes: SIZES, update };
}
