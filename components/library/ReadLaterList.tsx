"use client";

import NextLink from "next/link";
import { useEffect, useState } from "react";
import { api, toApiError } from "@/lib/api";
import type { QueuePage } from "@/lib/types";
import { QrDialog } from "./QrDialog";
import { secondary } from "./ui";
import { useFilters, type QueueSort } from "./useFilters";

const SORTS: Record<QueueSort, { label: string; query: string }> = {
  newest: { label: "Newest first", query: "sort=added&order=desc" },
  oldest: { label: "Oldest first", query: "sort=added&order=asc" },
  shortest: { label: "Shortest read", query: "sort=time&order=asc" },
  longest: { label: "Longest read", query: "sort=time&order=desc" },
};

export function ReadLaterList({ version, onChange }: { version: number; onChange: () => void }) {
  const { filters, update } = useFilters();
  const [result, setResult] = useState<{ query: string; data: QueuePage } | null>(null);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  const [qr, setQr] = useState<{ url: string; title: string }>();

  const query = `${SORTS[filters.queueSort].query}&page=${filters.page}&limit=20`;
  const data = result?.query === query ? result.data : null;

  useEffect(() => {
    let stale = false;
    let timer: ReturnType<typeof setTimeout>;
    api<QueuePage>("GET", `/read-later?${query}`)
      .then((next) => {
        if (stale) return;
        setError("");
        if (next.page > 1 && !next.items.length) return update({ page: next.page - 1 }, "replace");
        setResult({ query, data: next });
        // Reading times appear as the background work finishes.
        if (next.items.some((i) => i.extractStatus === "pending")) {
          timer = setTimeout(() => setTick((t) => t + 1), 3000);
        }
      })
      .catch((err) => !stale && setError(toApiError(err).message));
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [query, version, tick, update]);

  async function remove(id: string) {
    try {
      await api("DELETE", `/links/${id}/read-later`);
      onChange();
    } catch (err) {
      setError(toApiError(err).message);
    }
  }

  return (
    <main>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h1 className="mr-auto">Read later</h1>
        <select
          aria-label="Sort read-later list"
          value={filters.queueSort}
          onChange={(e) => update({ queueSort: e.target.value as QueueSort })}
          className={secondary}
        >
          {Object.entries(SORTS).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-md bg-danger-soft p-3 text-sm text-danger">
          {error}{" "}
          <button onClick={() => setTick((t) => t + 1)} className="font-medium underline">
            Retry
          </button>
        </div>
      )}
      {!data && !error && (
        <div role="status" aria-label="Loading read-later list" className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-muted-strong" />
          ))}
        </div>
      )}
      {data && !data.items.length && (
        <div className="rounded-xl border border-dashed border-input p-10 text-center">
          <p className="font-semibold">Nothing to read yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Press “Read later” on any link, or tick the box when adding one.</p>
        </div>
      )}

      <ul className="space-y-3">
        {data?.items.map((item) => (
          <li key={item.id} className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <h2 className={`break-words text-base font-medium ${item.status === "read" ? "text-muted-foreground" : ""}`}>
              <NextLink href={`/read/${item.id}`} className="hover:underline">
                {item.title}
              </NextLink>
            </h2>
            <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
              <span>{new URL(item.url).hostname.replace(/^www\./, "")}</span>
              <span>
                {item.extractStatus === "pending"
                  ? "Preparing…"
                  : item.readingTimeMinutes
                    ? `${item.readingTimeMinutes} min read`
                    : item.extractStatus === "failed"
                      ? "No reader view"
                      : ""}
              </span>
              {item.status === "read" ? <span>✓ Read</span> : item.readProgress > 0 && <span>{item.readProgress}% read</span>}
            </p>
            <div className="mt-2 h-1 overflow-hidden rounded bg-muted" aria-hidden>
              <div className="h-full bg-link" style={{ width: `${item.readProgress}%` }} />
            </div>
            <div className="mt-2 flex gap-4 text-control font-medium">
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                Open original
              </a>
              <button onClick={() => setQr(item)} className="hover:underline">
                QR code
              </button>
              <button onClick={() => remove(item.id)} className="text-muted-foreground hover:underline">
                Remove from Read later
              </button>
            </div>
          </li>
        ))}
      </ul>

      {data && data.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          <button disabled={data.page <= 1} onClick={() => update({ page: data.page - 1 })} className={secondary}>
            Previous
          </button>
          <span>
            Page {data.page} of {data.totalPages}
          </span>
          <button disabled={data.page >= data.totalPages} onClick={() => update({ page: data.page + 1 })} className={secondary}>
            Next
          </button>
        </div>
      )}
      {qr && <QrDialog link={qr} onClose={() => setQr(undefined)} />}
    </main>
  );
}
