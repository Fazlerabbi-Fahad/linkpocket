"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useTheme } from "next-themes";
import { api, ApiError } from "@/lib/api";
import type { User } from "@/lib/types";
import { Card } from "./Card";

const FIELDS = {
  name: { label: "Name", type: "text", autoComplete: "name", maxLength: 100 },
  email: { label: "Email", type: "email", autoComplete: "email", maxLength: 254 },
  password: { label: "Password", type: "password", autoComplete: "current-password", maxLength: 200 },
} as const;

const MODES = {
  login: {
    title: "Log in",
    fields: ["email", "password"],
    other: { href: "/register", prompt: "No account?", label: "Register" },
  },
  register: {
    title: "Create your account",
    fields: ["name", "email", "password"],
    other: { href: "/login", prompt: "Already registered?", label: "Log in" },
  },
} as const;

export function AuthForm({ mode }: { mode: keyof typeof MODES }) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const { title, fields, other } = MODES[mode];
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const { user } = await api<{ user: User }>("POST", `/auth/${mode}`, Object.fromEntries(new FormData(event.currentTarget)));
      // The theme saved on the account wins over this device's, so it follows the user around.
      if (user.preferences?.theme) setTheme(user.preferences.theme);
      // Only the app's own pages are accepted, so a crafted link cannot send anyone elsewhere.
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(next && /^\/(dashboard\?|read\/[a-f0-9]{24}$|settings\/(import-export|billing|team|extensions|appearance)$|extension\/connect$|ai\/(prompts|history|projects(\/[a-f0-9]{24})?)$|billing\/success$|admin(\/(users|staff|audit))?$|team\/accept\?token=[\w-]+$)/i.test(next) ? next : "/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError("Something went wrong. Try again."));
      setPending(false);
    }
  }

  return (
    <Card title={title}>
      {/* method="post" keeps the password out of the URL if submitted before hydration. */}
      <form method="post" onSubmit={onSubmit} className="space-y-4">
        {error && (
          <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
            {error.message}
          </p>
        )}
        {fields.map((name) => {
          const field = FIELDS[name];
          const newPassword = mode === "register" && name === "password";
          const fieldError = error?.fields[name]?.[0];
          return (
            <label key={name} className="block text-sm font-medium">
              {field.label}
              <input
                name={name}
                type={field.type}
                autoComplete={newPassword ? "new-password" : field.autoComplete}
                maxLength={field.maxLength}
                minLength={newPassword ? 8 : undefined}
                required
                aria-invalid={Boolean(fieldError)}
                className="mt-1 w-full rounded-md border border-input bg-card px-3 py-2 font-normal outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
              />
              {fieldError && <span className="mt-1 block font-normal text-danger">{fieldError}</span>}
            </label>
          );
        })}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-primary px-4 py-2 text-control font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
        >
          {pending ? "Please wait…" : title}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        {other.prompt}{" "}
        <Link href={other.href} className="font-medium text-link hover:underline">
          {other.label}
        </Link>
      </p>
    </Card>
  );
}
