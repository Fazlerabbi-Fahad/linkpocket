"use client";

import NextLink from "next/link";
import { useState } from "react";
import { LINK_STATUSES, type Collection, type Link, type LinkStatus } from "@/lib/types";
import { KIND_NAMES, PlatformBadge, isReadable, words } from "../ai/labels";
import { OutputContent } from "../ai/OutputContent";
import { Highlight } from "./Highlight";

/** Images come from third-party sites: no referrer is sent, and broken ones are hidden. */
function RemoteImage({ src, className, fallback }: { src: string; className: string; fallback: React.ReactNode }) {
  const [failedSrc, setFailedSrc] = useState("");
  if (!src || failedSrc === src) return fallback;
  return (
    // next/image is avoided on purpose: it would make our server fetch arbitrary URLs.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailedSrc(src)} className={className} />
  );
}

const action = "rounded-md px-2 py-1 text-control font-medium hover:bg-muted";

export function LinkCard({
  link,
  collection,
  query,
  activeTags,
  selected,
  onSelect,
  onTag,
  onFavorite,
  onStatus,
  onReadLater,
  onEdit,
  onQr,
  onDelete,
}: {
  link: Link;
  collection?: Collection;
  /** The current search text, used for highlighting. */
  query: string;
  activeTags: string[];
  selected: boolean;
  onSelect: () => void;
  onTag: (tag: string) => void;
  onFavorite: () => void;
  onStatus: (status: LinkStatus) => void;
  onReadLater: () => void;
  onEdit: () => void;
  onQr: () => void;
  onDelete: () => void;
}) {
  const host = new URL(link.url).hostname.replace(/^www\./, "");

  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm ${
        selected ? "border-primary ring-2 ring-ring/40" : "border-border"
      }`}
    >
      <label className="absolute left-2 top-2 flex cursor-pointer rounded-md bg-card/90 p-1.5 shadow">
        <input type="checkbox" checked={selected} onChange={onSelect} aria-label={`Select ${link.title}`} className="size-4 accent-primary" />
      </label>
      <RemoteImage
        src={link.previewImage}
        className="aspect-[1.91/1] w-full object-cover"
        fallback={
          <div aria-hidden className="flex aspect-[1.91/1] items-center justify-center bg-muted text-4xl font-bold text-muted-foreground/50">
            {host[0]?.toUpperCase()}
          </div>
        }
      />
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <RemoteImage src={link.faviconUrl} className="size-4" fallback={<span aria-hidden>🌐</span>} />
          <span className="truncate">
            {/* While searching, show the whole address: the match may be in its path. */}
            {query ? <Highlight text={link.url.replace(/^https?:\/\//, "")} query={query} /> : host}
          </span>
        </div>
        {link.ai && (
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <PlatformBadge platform={link.ai.platform} />
            <span className="font-medium">{KIND_NAMES[link.kind]}</span>
            <span>
              {words(link.ai.purpose)} · {words(link.ai.workStatus)}
            </span>
          </div>
        )}
        <h3 className="line-clamp-2 break-words text-base font-medium">
          <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
            <Highlight text={link.title} query={query} />
          </a>
        </h3>
        {link.description && (
          <p className="line-clamp-2 break-words text-sm text-muted-foreground">
            <Highlight text={link.description} query={query} snippet />
          </p>
        )}
        {link.ai?.summary && (
          <p className="line-clamp-3 break-words text-sm text-muted-foreground">
            <Highlight text={link.ai.summary} query={query} snippet />
          </p>
        )}
        <OutputContent content={link.ai?.content ?? ""} />
        {link.notes && (
          <p className="line-clamp-3 whitespace-pre-line break-words rounded-md bg-warning-soft p-2 text-sm">
            <Highlight text={link.notes} query={query} snippet />
          </p>
        )}
        {link.tags.length > 0 && (
          <ul aria-label="Tags" className="flex flex-wrap gap-1">
            {link.tags.map((t) => (
              <li key={t}>
                <button
                  onClick={() => onTag(t)}
                  aria-pressed={activeTags.includes(t)}
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    activeTags.includes(t) ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground hover:bg-accent-strong"
                  }`}
                >
                  <Highlight text={t} query={query} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {collection && (
          <p className="mt-auto text-sm text-muted-foreground">
            {collection.icon} {collection.name}
          </p>
        )}
      </div>
      {link.readProgress > 0 && (
        <div className="h-1 bg-muted" title={`${link.readProgress}% read`}>
          <div className="h-full bg-link" style={{ width: `${link.readProgress}%` }} />
        </div>
      )}
      {isReadable(link) && (
        <div className="flex items-center gap-1 border-t border-border px-2 pt-2">
          <NextLink href={`/read/${link.id}`} className={`${action} text-link`}>
            Reader view
          </NextLink>
          <button onClick={onReadLater} aria-pressed={link.readLater} className={`${action} ml-auto`}>
            {link.readLater ? "✓ In Read later" : "+ Read later"}
          </button>
        </div>
      )}
      <div className="flex items-center gap-1 p-2">
        <button
          onClick={onFavorite}
          aria-pressed={link.isFavorite}
          aria-label="Favorite"
          title={link.isFavorite ? "Remove from favorites" : "Add to favorites"}
          className={`${action} text-base ${link.isFavorite ? "text-star" : "text-muted-foreground"}`}
        >
          {link.isFavorite ? "★" : "☆"}
        </button>
        <select
          aria-label="Status"
          value={link.status}
          onChange={(event) => onStatus(event.target.value as LinkStatus)}
          className="rounded-md border border-border bg-card px-1 py-1 text-control capitalize"
        >
          {LINK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button onClick={onQr} className={`${action} ml-auto`}>
          QR code
        </button>
        <button onClick={onEdit} className={action}>
          Edit
        </button>
        <button onClick={onDelete} className={`${action} text-danger`}>
          Delete
        </button>
      </div>
    </article>
  );
}
