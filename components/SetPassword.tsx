"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api, ApiError, toApiError } from "@/lib/api";
import { Card } from "./Card";

/** The page behind the one-time link emailed to new staff. */
export function SetPassword({ token }: { token?: string }) {
  const [error, setError] = useState<ApiError | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await api("POST", "/auth/set-password", { token, password: new FormData(event.currentTarget).get("password") });
      setDone(true);
    } catch (err) {
      setError(toApiError(err));
      setPending(false);
    }
  }

  if (!token) {
    return (
      <Card title="Set your password">
        <p role="alert" className="text-danger">This link is missing its token.</p>
      </Card>
    );
  }

  return (
    <Card title="Set your password">
      {done ? (
        <>
          <p role="status">Your password is set.</p>
          <Link href="/login" className="mt-4 inline-block font-medium text-link hover:underline">
            Log in
          </Link>
        </>
      ) : (
        <form method="post" onSubmit={onSubmit} className="space-y-4">
          {error && (
            <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
              {error.fields.password?.[0] ?? error.message}
            </p>
          )}
          <label className="block text-sm font-medium">
            New password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={200}
              required
              className="mt-1 w-full rounded-md border border-input bg-card px-3 py-2 font-normal outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
            />
          </label>
          <p className="text-sm text-muted-foreground">At least 8 characters. This link works once and expires 24 hours after it was sent.</p>
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-md bg-primary px-4 py-2 text-control font-medium text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
          >
            {pending ? "Please wait…" : "Set password"}
          </button>
        </form>
      )}
    </Card>
  );
}
