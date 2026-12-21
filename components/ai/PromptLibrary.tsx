"use client";

import { useEffect, useState } from "react";
import { api, toApiError } from "@/lib/api";
import type { Prompt, PromptPage, TagCount } from "@/lib/types";
import { ConfirmDialog, control, primary, secondary } from "../library/ui";
import { PlatformBadge } from "./labels";
import { PromptDialog, UsePromptDialog } from "./PromptDialogs";
import { useWorkspace } from "./useWorkspace";

type Dialog = { type: "edit"; prompt?: Prompt } | { type: "use" | "delete"; prompt: Prompt };

export function PromptLibrary() {
  const { projects, version, reload } = useWorkspace();
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PromptPage>();
  const [tags, setTags] = useState<TagCount[]>([]);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState<Dialog>();

  // Waits for a pause in typing before searching.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let stale = false;
    const query = new URLSearchParams({ page: String(page), ...(q && { q }), ...(tag && { tags: tag }) });
    Promise.all([api<PromptPage>("GET", `/prompts?${query}`), api<{ items: TagCount[] }>("GET", "/prompts/tags")])
      .then(([prompts, t]) => {
        if (stale) return;
        setError("");
        if (prompts.page > 1 && !prompts.items.length) return setPage(prompts.page - 1);
        setData(prompts);
        setTags(t.items);
      })
      .catch((err) => !stale && setError(toApiError(err).message));
    return () => {
      stale = true;
    };
  }, [q, tag, page, version]);

  const done = () => {
    setDialog(undefined);
    reload();
  };

  async function favorite(prompt: Prompt) {
    try {
      await api("PATCH", `/prompts/${prompt.id}`, { isFavorite: !prompt.isFavorite });
      reload();
    } catch (err) {
      setError(toApiError(err).message);
    }
  }

  const pill = (active: boolean) =>
    `rounded-full px-2 py-0.5 text-xs ${active ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground hover:bg-accent-strong"}`;

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1>Prompts</h1>
        <button onClick={() => setDialog({ type: "edit" })} className={primary}>
          New prompt
        </button>
      </div>
      <input
        type="search"
        aria-label="Search prompts"
        placeholder="Search prompts"
        maxLength={200}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={control}
      />
      {(tags.length > 0 || tag) && (
        <div role="group" aria-label="Filter by tag" className="flex flex-wrap gap-1">
          {tags.map((t) => (
            <button
              key={t.name}
              aria-pressed={tag === t.name}
              onClick={() => {
                setTag(tag === t.name ? "" : t.name);
                setPage(1);
              }}
              className={pill(tag === t.name)}
            >
              {t.name} {t.count}
            </button>
          ))}
        </div>
      )}
      {error && (
        <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
          {error}
        </p>
      )}
      {!data && !error && <p role="status">Loading…</p>}
      {data?.items.length === 0 && (
        <p className="text-sm text-muted-foreground">{q || tag ? "No prompts match." : "Save a prompt you use often."}</p>
      )}
      <ul className="space-y-3">
        {data?.items.map((p) => (
          <li key={p.id} className="space-y-2 rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-start gap-2">
              <h2 className="mr-auto break-words text-base font-medium">{p.title}</h2>
              {p.platformHint !== "other" && <PlatformBadge platform={p.platformHint} />}
              <button
                onClick={() => favorite(p)}
                aria-pressed={p.isFavorite}
                aria-label="Favorite"
                className={p.isFavorite ? "text-star" : "text-muted-foreground"}
              >
                {p.isFavorite ? "★" : "☆"}
              </button>
            </div>
            <p className="line-clamp-3 whitespace-pre-line break-words text-sm text-muted-foreground">{p.body}</p>
            <p className="text-xs text-muted-foreground">
              {p.useCount ? `Used ${p.useCount} ${p.useCount === 1 ? "time" : "times"}` : "Not used yet"}
              {p.tags.length > 0 && ` · ${p.tags.join(", ")}`}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setDialog({ type: "use", prompt: p })} className={primary}>
                Use
              </button>
              <button onClick={() => setDialog({ type: "edit", prompt: p })} className={secondary}>
                Edit
              </button>
              <button onClick={() => setDialog({ type: "delete", prompt: p })} className={`${secondary} ml-auto text-danger`}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className={secondary}>
            Previous
          </button>
          <span>
            Page {data.page} of {data.totalPages}
          </span>
          <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className={secondary}>
            Next
          </button>
        </div>
      )}
      {dialog?.type === "edit" && (
        <PromptDialog
          prompt={dialog.prompt}
          projects={projects}
          tagNames={tags.map((t) => t.name)}
          onClose={() => setDialog(undefined)}
          onSaved={done}
        />
      )}
      {dialog?.type === "use" && <UsePromptDialog prompt={dialog.prompt} onClose={() => setDialog(undefined)} onUsed={reload} />}
      {dialog?.type === "delete" && (
        <ConfirmDialog
          title="Delete prompt?"
          message={`"${dialog.prompt.title}" will be permanently deleted.`}
          onClose={() => setDialog(undefined)}
          onConfirm={async () => {
            await api("DELETE", `/prompts/${dialog.prompt.id}`);
            done();
          }}
        />
      )}
    </>
  );
}
