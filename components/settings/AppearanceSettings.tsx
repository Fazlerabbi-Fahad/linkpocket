"use client";

import { useEffect, useState } from "react";
import type { Theme } from "@/lib/types";
import { useThemeChoice } from "../theme/useThemeChoice";

const OPTIONS: { value: Theme; label: string; hint: string }[] = [
  { value: "light", label: "Light", hint: "Always use the light theme." },
  { value: "dark", label: "Dark", hint: "Always use the dark theme." },
  { value: "system", label: "System", hint: "Follow this device’s setting." },
];

export function AppearanceSettings() {
  const { theme, choose } = useThemeChoice();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <section className="space-y-4">
      <h1>Appearance</h1>
      <fieldset className="space-y-2">
        <legend className="mb-2 font-medium">Theme</legend>
        {OPTIONS.map(({ value, label, hint }) => (
          <label key={value} className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-card p-3 has-[:checked]:border-primary">
            <input
              type="radio"
              name="theme"
              value={value}
              checked={mounted && theme === value}
              onChange={() => choose(value)}
              className="mt-1.5 size-4 accent-primary"
            />
            <span>
              <span className="block font-medium">{label}</span>
              <span className="block text-sm text-muted-foreground">{hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <p className="text-sm text-muted-foreground">Your choice is saved to your account, so it follows you to other devices.</p>
    </section>
  );
}
