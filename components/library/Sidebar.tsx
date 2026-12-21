"use client";

import NextLink from "next/link";
import type { Collection, TagCount } from "@/lib/types";
import { inTreeOrder } from "./tree";

const row = "flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm";
const rowState = (active: boolean) => (active ? "bg-accent-strong font-medium text-accent-foreground" : "hover:bg-muted-strong/60");

export function Sidebar({
  collections,
  selectedId,
  onSelect,
  kind,
  onKind,
  readLaterOpen,
  unreadCount,
  onReadLater,
  onNew,
  onEdit,
  tags,
  activeTags,
  tagMatch,
  onTag,
  onTagMatch,
  onEditTag,
}: {
  /** Null while loading. */
  collections: Collection[] | null;
  selectedId?: string;
  onSelect: (id?: string) => void;
  kind?: "ai_conversation" | "ai_output";
  onKind: (kind: "ai_conversation" | "ai_output") => void;
  readLaterOpen: boolean;
  unreadCount: number;
  onReadLater: () => void;
  onNew: () => void;
  onEdit: (collection: Collection) => void;
  tags: TagCount[];
  activeTags: string[];
  tagMatch: "any" | "all";
  onTag: (tag: string) => void;
  onTagMatch: (match: "any" | "all") => void;
  onEditTag: (tag: TagCount) => void;
}) {
  // A shared or old URL may filter by a tag that no longer exists; it must stay removable.
  const missing = activeTags.filter((name) => !tags.some((t) => t.name === name)).map((name) => ({ name, count: 0 }));
  return (
    <nav aria-label="Collections" className="space-y-1">
      <div className="flex">
        <button
          onClick={() => onSelect()}
          aria-current={(!selectedId && !readLaterOpen && !kind) || undefined}
          className={`${row} ${rowState(!selectedId && !readLaterOpen && !kind)}`}
        >
          <span aria-hidden>🔖</span> All links
        </button>
      </div>
      <div className="flex">
        <button onClick={onReadLater} aria-current={readLaterOpen || undefined} className={`${row} ${rowState(readLaterOpen)}`}>
          <span aria-hidden>📖</span> Read later
          {unreadCount > 0 && (
            <span className="ml-auto rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground">
              {unreadCount}
              <span className="sr-only"> unread</span>
            </span>
          )}
        </button>
      </div>
      <h2 className="px-2 pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">AI Workspace</h2>
      {(
        [
          ["ai_conversation", "💬", "Conversations"],
          ["ai_output", "📄", "Outputs"],
        ] as const
      ).map(([value, icon, label]) => (
        <div key={value} className="flex">
          <button onClick={() => onKind(value)} aria-current={kind === value || undefined} className={`${row} ${rowState(kind === value)}`}>
            <span aria-hidden>{icon}</span> {label}
          </button>
        </div>
      ))}
      {(
        [
          ["/ai/prompts", "✨", "Prompts"],
          ["/ai/projects", "🗂️", "Projects"],
          ["/ai/history", "🕘", "History"],
        ] as const
      ).map(([href, icon, label]) => (
        <div key={href} className="flex">
          <NextLink href={href} className={`${row} ${rowState(false)}`}>
            <span aria-hidden>{icon}</span> {label}
          </NextLink>
        </div>
      ))}
      <h2 className="px-2 pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Collections</h2>
      {!collections && (
        <div aria-label="Loading collections" role="status" className="space-y-2 p-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-5 animate-pulse rounded bg-muted-strong" />
          ))}
        </div>
      )}
      <ul className="space-y-1">
        {collections &&
          inTreeOrder(collections).map(({ collection: c, depth }) => (
            <li key={c.id} className={`flex items-center gap-1 ${depth ? "pl-5" : ""}`}>
              <button
                onClick={() => onSelect(c.id)}
                aria-current={selectedId === c.id || undefined}
                title={c.description || undefined}
                className={`${row} ${rowState(selectedId === c.id)}`}
              >
                <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
                <span aria-hidden>{c.icon}</span>
                <span className="truncate">{c.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">{c.linkCount}</span>
              </button>
              <button
                onClick={() => onEdit(c)}
                aria-label={`Edit collection ${c.name}`}
                className="rounded-md px-1.5 py-1 text-muted-foreground hover:bg-muted-strong hover:text-foreground"
              >
                ⋯
              </button>
            </li>
          ))}
      </ul>
      <button onClick={onNew} disabled={!collections} className="px-2 py-1.5 text-sm font-medium text-link hover:underline">
        + New collection
      </button>

      <h2 className="px-2 pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tags</h2>
      {activeTags.length > 1 && (
        <label className="flex items-center gap-2 px-2 text-xs text-muted-foreground">
          Show links with
          <select
            value={tagMatch}
            onChange={(event) => onTagMatch(event.target.value as "any" | "all")}
            className="rounded-md border border-input bg-card px-1 py-0.5"
          >
            <option value="any">any</option>
            <option value="all">all</option>
          </select>
          of them
        </label>
      )}
      {collections && !tags.length && !missing.length && <p className="px-2 text-sm text-muted-foreground">No tags yet.</p>}
      <ul className="max-h-64 space-y-1 overflow-y-auto">
        {[...missing, ...tags].map((t) => (
          <li key={t.name} className="flex items-center gap-1">
            <button
              onClick={() => onTag(t.name)}
              aria-pressed={activeTags.includes(t.name)}
              className={`${row} ${rowState(activeTags.includes(t.name))}`}
            >
              <span aria-hidden className="text-muted-foreground">#</span>
              <span className="truncate">{t.name}</span>
              <span className="ml-auto text-xs text-muted-foreground">{t.count}</span>
            </button>
            {t.count > 0 && (
              <button
                onClick={() => onEditTag(t)}
                aria-label={`Edit tag ${t.name}`}
                className="rounded-md px-1.5 py-1 text-muted-foreground hover:bg-muted-strong hover:text-foreground"
              >
                ⋯
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
