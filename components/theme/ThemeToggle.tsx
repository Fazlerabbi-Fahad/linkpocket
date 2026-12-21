"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Theme } from "@/lib/types";
import { useThemeChoice } from "./useThemeChoice";

const OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

const icon = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const Sun = () => (
  <svg {...icon}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const Moon = () => (
  <svg {...icon}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

/** A sun/moon button that opens a Light / Dark / System menu. */
export function ThemeToggle() {
  const { theme, choose } = useThemeChoice();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const menuId = useId();

  // The saved theme is only known in the browser, so nothing theme-specific renders before this.
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const away = (event: Event) => !root.current?.contains(event.target as Node) && setOpen(false);
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        root.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-label="Theme"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(!open)}
        className="relative flex size-9 items-center justify-center rounded-md border border-input bg-card text-foreground hover:bg-muted"
      >
        {/* Both icons are in the page; CSS shows the one for the theme in use, so nothing flashes. */}
        <span className="dark:hidden">
          <Sun />
        </span>
        <span className="hidden dark:inline">
          <Moon />
        </span>
      </button>
      {open && (
        <div id={menuId} role="menu" aria-label="Theme" className="absolute right-0 z-30 mt-1 w-36 rounded-md border border-border bg-card p-1 text-sm shadow-lg">
          {OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              role="menuitemradio"
              aria-checked={mounted && theme === value}
              onClick={() => {
                choose(value);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between rounded px-3 py-2 text-left hover:bg-muted aria-checked:font-medium aria-checked:text-link"
            >
              {label}
              {mounted && theme === value && <span aria-hidden>✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
