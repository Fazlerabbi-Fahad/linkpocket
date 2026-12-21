"use client";

import NextLink from "next/link";
import { useEffect, useState } from "react";
import { api, toApiError } from "@/lib/api";
import type { ConnectedExtension } from "@/lib/types";
import { formatDate } from "../billing/PlanBanner";
import { primary, secondary } from "../library/ui";

export function ExtensionList() {
  const [items, setItems] = useState<ConnectedExtension[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ items: ConnectedExtension[] }>("GET", "/account/extensions")
      .then((data) => setItems(data.items))
      .catch((err) => setError(toApiError(err).message));
  }, []);

  async function revoke(id: string) {
    setError("");
    try {
      await api("DELETE", `/account/extensions/${id}`);
      setItems((current) => current?.filter((item) => item.id !== id));
    } catch (err) {
      setError(toApiError(err).message);
    }
  }

  return (
    <>
      <h1>Browser extension</h1>
      {error && (
        <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
          {error}
        </p>
      )}
      {!items && !error && <p role="status">Loading…</p>}
      {items?.length === 0 && <p className="text-sm text-muted-foreground">No extensions are connected.</p>}
      {items && items.length > 0 && (
        <ul className="divide-y divide-border rounded-xl border border-border bg-card px-4">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <span>
                <span className="font-medium">{item.name}</span>
                <span className="block text-muted-foreground">
                  Connected {formatDate(item.createdAt)} ·{" "}
                  {item.lastUsedAt ? `last used ${formatDate(item.lastUsedAt)}` : "not used yet"}
                </span>
              </span>
              <button onClick={() => revoke(item.id)} aria-label={`Revoke ${item.name}`} className={secondary}>
                Revoke
              </button>
            </li>
          ))}
        </ul>
      )}
      <NextLink href="/extension/connect" className={`${primary} inline-block`}>
        Connect an extension
      </NextLink>
    </>
  );
}
