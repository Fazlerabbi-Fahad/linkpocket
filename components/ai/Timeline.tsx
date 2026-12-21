"use client";

import { PLATFORMS } from "@linkpocket/shared";
import NextLink from "next/link";
import { useEffect, useState } from "react";
import { api, toApiError } from "@/lib/api";
import type { Collection, Prompt, TimelineEntry, TimelinePage } from "@/lib/types";
import { control, secondary } from "../library/ui";
import { KIND_NAMES, PLATFORM_NAMES, PlatformBadge, words } from "./labels";
import { OutputContent } from "./OutputContent";
import { UsePromptDialog } from "./PromptDialogs";

/** The start or end of a day as the user's clock has it. */
const edge = (day: string, time: string) => new Date(`${day}T${time}`).toISOString();

function Entry({ entry, project, onUse }: { entry: TimelineEntry; project?: Collection; onUse: (p: Prompt) => void }) {
  const platform = entry.kind === "prompt" ? entry.prompt.platformHint : entry.link.ai?.platform;
  return (
    <li className="relative pl-6">
      <span aria-hidden className="absolute -left-[5px] top-4 size-2.5 rounded-full bg-link" />
      <article className="space-y-1 rounded-xl border border-border bg-card p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <time dateTime={entry.date}>{new Date(entry.date).toLocaleTimeString(undefined, { timeStyle: "short" })}</time>
          <span>{KIND_NAMES[entry.kind]}</span>
          {platform && platform !== "other" && <PlatformBadge platform={platform} />}
          {entry.kind !== "prompt" && entry.link.ai && <span>{words(entry.link.ai.workStatus)}</span>}
          {project && <span className="ml-auto">{project.icon} {project.name}</span>}
        </div>
        {entry.kind === "prompt" ? (
          <>
            <h3 className="break-words text-base font-medium">{entry.prompt.title}</h3>
            <p className="line-clamp-2 break-words text-sm text-muted-foreground">{entry.prompt.body}</p>
            <button onClick={() => onUse(entry.prompt)} className="text-sm font-medium text-link underline">
              Use
            </button>
          </>
        ) : (
          <>
            <h3 className="break-words text-base font-medium">
              <a href={entry.link.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {entry.link.title}
              </a>
            </h3>
            {(entry.link.ai?.summary || entry.link.description) && (
              <p className="line-clamp-3 break-words text-sm text-muted-foreground">{entry.link.ai?.summary || entry.link.description}</p>
            )}
            <OutputContent content={entry.link.ai?.content ?? ""} />
          </>
        )}
      </article>
    </li>
  );
}

/** A vertical history grouped by day, in the user's local time. */
export function Timeline({
  path,
  version,
  projects = [],
}: {
  path: string;
  version: number;
  /** Given on the all-projects history, to name each entry's project. */
  projects?: Collection[];
}) {
  const [filters, setFilters] = useState({ kind: "", platform: "", from: "", to: "" });
  const [items, setItems] = useState<TimelineEntry[]>();
  const [cursor, setCursor] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [using, setUsing] = useState<Prompt>();
  const [refresh, setRefresh] = useState(0);

  const query = new URLSearchParams({
    ...(filters.kind && { kind: filters.kind }),
    ...(filters.platform && { platform: filters.platform }),
    ...(filters.from && { from: edge(filters.from, "00:00:00.000") }),
    ...(filters.to && { to: edge(filters.to, "23:59:59.999") }),
  }).toString();
  // Which list is on screen, so a late "load more" never adds to a different one.
  const list = `${path}?${query}#${version}.${refresh}`;
  const [shown, setShown] = useState("");

  useEffect(() => {
    let stale = false;
    setError("");
    api<TimelinePage>("GET", `${path}?${query}`)
      .then((page) => {
        if (stale) return;
        setItems(page.items);
        setCursor(page.nextCursor);
        setShown(list);
      })
      .catch((err) => !stale && setError(toApiError(err).message));
    return () => {
      stale = true;
    };
  }, [path, query, list]);

  async function more() {
    const from = cursor;
    setCursor(null);
    try {
      const params = new URLSearchParams(query);
      params.set("cursor", from!);
      const page = await api<TimelinePage>("GET", `${path}?${params}`);
      setItems((current) => [...(current ?? []), ...page.items]);
      setCursor(page.nextCursor);
    } catch (err) {
      setError(toApiError(err).message);
      setCursor(from);
    }
  }

  const days: { day: string; entries: TimelineEntry[] }[] = [];
  for (const entry of items ?? []) {
    const day = new Date(entry.date).toLocaleDateString(undefined, { dateStyle: "full" });
    if (days.at(-1)?.day !== day) days.push({ day, entries: [] });
    days.at(-1)!.entries.push(entry);
  }
  const set = (name: keyof typeof filters) => (event: { target: { value: string } }) =>
    setFilters({ ...filters, [name]: event.target.value });
  const byId = new Map(projects.map((p) => [p.id, p]));
  const filtered = Object.values(filters).some(Boolean);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-2 text-sm">
        <label>
          Type
          <select value={filters.kind} onChange={set("kind")} className={control}>
            <option value="">Everything</option>
            {Object.entries(KIND_NAMES).map(([value, name]) => (
              <option key={value} value={value}>
                {name}s
              </option>
            ))}
          </select>
        </label>
        <label>
          Platform
          <select value={filters.platform} onChange={set("platform")} className={control}>
            <option value="">Any</option>
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {PLATFORM_NAMES[p]}
              </option>
            ))}
          </select>
        </label>
        <label>
          From
          <input type="date" value={filters.from} max={filters.to} onChange={set("from")} className={control} />
        </label>
        <label>
          To
          <input type="date" value={filters.to} min={filters.from} onChange={set("to")} className={control} />
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
          {error}{" "}
          <NextLink href="/pricing" className="underline">
            See plans
          </NextLink>
        </p>
      )}
      {!items && !error && <p role="status">Loading…</p>}
      {items?.length === 0 && (
        <p className="text-sm text-muted-foreground">{filtered ? "Nothing matches these filters." : "Nothing here yet."}</p>
      )}

      {days.map(({ day, entries }) => (
        <div key={day}>
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">{day}</h2>
          <ol className="space-y-3 border-l-2 border-border">
            {entries.map((entry) => {
              const id = entry.kind === "prompt" ? entry.prompt.id : entry.link.id;
              const projectId = entry.kind === "prompt" ? entry.prompt.collectionId : entry.link.collectionId;
              return <Entry key={id} entry={entry} project={byId.get(projectId ?? "")} onUse={setUsing} />;
            })}
          </ol>
        </div>
      ))}
      {cursor && shown === list && (
        <button onClick={more} className={secondary}>
          Load more
        </button>
      )}
      {using && <UsePromptDialog prompt={using} onClose={() => setUsing(undefined)} onUsed={() => setRefresh((r) => r + 1)} />}
    </section>
  );
}
