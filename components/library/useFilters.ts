"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { LINK_STATUSES, type Kind, type LinkStatus } from "@/lib/types";

/** Everything that decides what the list shows. It lives in the URL, so it can be bookmarked. */
export const QUEUE_SORTS = ["newest", "oldest", "shortest", "longest"] as const;
export type QueueSort = (typeof QUEUE_SORTS)[number];

export type Filters = {
  /** "later" shows the read-later queue instead of the library. */
  view?: "later";
  queueSort: QueueSort;
  q: string;
  /** Set by the AI Workspace entries in the sidebar. */
  kind?: Exclude<Kind, "link">;
  collectionId?: string;
  status?: LinkStatus;
  favorite: boolean;
  tags: string[];
  tagMatch: "any" | "all";
  sort: "relevance" | "date";
  page: number;
};

/** URLs can be typed or edited by hand, so anything invalid is ignored. */
export function parseFilters(params: URLSearchParams): Filters {
  const collectionId = params.get("collection") ?? "";
  const status = params.get("status") as LinkStatus;
  const page = Number(params.get("page"));
  const tags = (params.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t && t.length <= 30);

  const queueSort = params.get("by") as QueueSort;

  return {
    view: params.get("view") === "later" ? "later" : undefined,
    queueSort: QUEUE_SORTS.includes(queueSort) ? queueSort : "newest",
    q: (params.get("q") ?? "").slice(0, 200),
    kind: (["ai_conversation", "ai_output"] as const).find((k) => k === params.get("kind")),
    collectionId: /^[a-f0-9]{24}$/i.test(collectionId) ? collectionId : undefined,
    status: LINK_STATUSES.includes(status) ? status : undefined,
    favorite: params.get("favorite") === "true",
    tags: [...new Set(tags)].slice(0, 20),
    tagMatch: params.get("match") === "all" ? "all" : "any",
    sort: params.get("sort") === "date" ? "date" : "relevance",
    page: Number.isInteger(page) && page > 0 && page <= 100_000 ? page : 1,
  };
}

/** The address bar form, with defaults left out. */
function toSearch(f: Filters): string {
  const params = new URLSearchParams();
  if (f.view) params.set("view", f.view);
  if (f.view && f.queueSort !== "newest") params.set("by", f.queueSort);
  if (f.q) params.set("q", f.q);
  if (f.kind) params.set("kind", f.kind);
  if (f.collectionId) params.set("collection", f.collectionId);
  if (f.status) params.set("status", f.status);
  if (f.favorite) params.set("favorite", "true");
  if (f.tags.length) params.set("tags", f.tags.join(","));
  if (f.tagMatch === "all") params.set("match", "all");
  if (f.sort === "date") params.set("sort", "date");
  if (f.page > 1) params.set("page", String(f.page));
  return params.size ? `?${params}` : "";
}

export function toApiQuery(f: Filters): string {
  const params = new URLSearchParams({
    page: String(f.page),
    limit: "24",
    sort: f.sort,
    tagMatch: f.tagMatch,
  });
  if (f.q) params.set("q", f.q);
  if (f.kind) params.set("kind", f.kind);
  if (f.collectionId) params.set("collectionId", f.collectionId);
  if (f.status) params.set("status", f.status);
  if (f.favorite) params.set("favorite", "true");
  if (f.tags.length) params.set("tags", f.tags.join(","));
  return params.toString();
}

export function useFilters() {
  const params = useSearchParams();
  const filters = useMemo(() => parseFilters(new URLSearchParams(params)), [params]);

  /** Any change other than paging goes back to page 1. "replace" adds no history entry. */
  const update = useCallback((changes: Partial<Filters>, mode: "push" | "replace" = "push") => {
    // Read from the address bar, so delayed callers never work from stale values.
    const current = parseFilters(new URLSearchParams(window.location.search));
    const url = window.location.pathname + toSearch({ ...current, page: 1, ...changes });
    if (url === window.location.pathname + window.location.search) return;
    // Next keeps useSearchParams in step with the History API.
    if (mode === "push") window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  }, []);

  return { filters, update };
}
