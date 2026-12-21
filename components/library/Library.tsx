"use client";

import { useCallback, useEffect, useState } from "react";
import { api, toApiError } from "@/lib/api";
import { LINK_STATUSES, type Collection, type Link, type LinkPage, type LinkStatus, type TagCount } from "@/lib/types";
import NextLink from "next/link";
import { PlanBanner } from "../billing/PlanBanner";
import { CollectionDialog } from "./CollectionDialog";
import { LinkCard } from "./LinkCard";
import { AddLinkDialog, EditLinkDialog } from "./LinkDialogs";
import { QrDialog } from "./QrDialog";
import { ReadLaterList } from "./ReadLaterList";
import { Sidebar } from "./Sidebar";
import { BulkTagDialog, EditTagDialog, MoveDialog } from "./TagDialogs";
import { ConfirmDialog, primary, secondary } from "./ui";
import { toApiQuery, useFilters } from "./useFilters";

type Dialog =
  | { type: "add-link" }
  | { type: "edit-link"; link: Link }
  | { type: "delete-link"; link: Link }
  | { type: "qr"; link: Link }
  | { type: "collection"; collection?: Collection }
  | { type: "delete-collection"; collection: Collection }
  | { type: "edit-tag"; tag: TagCount }
  | { type: "delete-tag"; tag: TagCount }
  | { type: "bulk-tags"; mode: "add" | "remove" }
  | { type: "bulk-move" }
  | { type: "bulk-delete" };

const grid = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

export function Library() {
  const { filters: filter, update } = useFilters();
  const [tags, setTags] = useState<TagCount[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  // Tied to the query it was made in, so hidden links are never acted on.
  const [selection, setSelection] = useState<{ query: string; ids: string[] }>({ query: "", ids: [] });
  const [notice, setNotice] = useState("");
  const [collections, setCollections] = useState<Collection[] | null>(null);
  // The query the links belong to, so a filter change never shows the previous results.
  const [result, setResult] = useState<{ query: string; data: LinkPage } | null>(null);
  const [error, setError] = useState("");
  const [upgrade, setUpgrade] = useState(false);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [version, setVersion] = useState(0);

  const query = toApiQuery(filter);
  const links = result?.query === query ? result.data : null;
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const close = () => setDialog(null);
  const done = () => {
    close();
    reload();
  };
  const show = (changes: Parameters<typeof update>[0]) => {
    setError("");
    setNotice("");
    update(changes);
  };
  const toggleTag = (name: string) =>
    show({ tags: filter.tags.includes(name) ? filter.tags.filter((t) => t !== name) : [...filter.tags, name] });

  useEffect(() => {
    let stale = false;
    const fail = (err: unknown) => {
      if (stale) return;
      setError(toApiError(err).message);
      setUpgrade(toApiError(err).code === "plan_limit");
    };
    setError("");
    // Loaded apart from the links, so a refused search leaves the sidebar working.
    Promise.all([
      api<{ items: Collection[] }>("GET", "/collections"),
      api<{ items: TagCount[] }>("GET", "/tags"),
      api<{ unreadCount: number }>("GET", "/read-later?limit=1"),
    ])
      .then(([c, t, later]) => {
        if (stale) return;
        setCollections(c.items);
        setTags(t.items);
        setUnreadCount(later.unreadCount);
      })
      .catch(fail);
    api<LinkPage>("GET", `/links/search?${query}`)
      .then((data) => {
        if (stale) return;
        // Deleting the last link on the last page leaves that page empty.
        if (data.page > 1 && data.items.length === 0) update({ page: data.page - 1 }, "replace");
        else setResult({ query, data });
      })
      .catch(fail);
    return () => {
      stale = true;
    };
  }, [query, version, update]);

  /** For one-click actions, which have no dialog to show an error in. */
  async function act(change: () => Promise<unknown>) {
    try {
      await change();
      reload();
    } catch (err) {
      setError(toApiError(err).message);
      setUpgrade(toApiError(err).code === "plan_limit");
    }
  }

  const byId = new Map(collections?.map((c) => [c.id, c]));
  const selected = filter.collectionId ? byId.get(filter.collectionId) : undefined;
  const filtered = Boolean(filter.q || filter.status || filter.favorite || filter.tags.length);
  const tagNames = tags.map((t) => t.name);

  const selectedLinks =
    selection.query === query ? (links?.items.filter((l) => selection.ids.includes(l.id)) ?? []) : [];
  const select = (ids: string[]) => setSelection({ query, ids });
  const toggleSelected = (id: string) => {
    const ids = selectedLinks.map((l) => l.id);
    select(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  };
  const bulkDone = () => {
    select([]);
    done();
  };

  return (
    <>
    <PlanBanner version={version} />
    <div className="grid gap-6 py-6 md:grid-cols-[15rem_minmax(0,1fr)]">
      <Sidebar
        collections={collections}
        selectedId={filter.collectionId}
        onSelect={(collectionId) => show({ collectionId, view: undefined, kind: undefined })}
        kind={filter.view ? undefined : filter.kind}
        onKind={(kind) => show({ kind, view: undefined, collectionId: undefined })}
        readLaterOpen={filter.view === "later"}
        unreadCount={unreadCount}
        onReadLater={() => show({ view: "later" })}
        onNew={() => setDialog({ type: "collection" })}
        onEdit={(collection) => setDialog({ type: "collection", collection })}
        tags={tags}
        activeTags={filter.tags}
        tagMatch={filter.tagMatch}
        onTag={(name) => (filter.view ? show({ view: undefined, tags: [name] }) : toggleTag(name))}
        onTagMatch={(tagMatch) => show({ tagMatch })}
        onEditTag={(tag) => setDialog({ type: "edit-tag", tag })}
      />

      {filter.view === "later" ? (
        <ReadLaterList version={version} onChange={reload} />
      ) : (
      <main>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h1 className="mr-auto">
            {selected ? `${selected.icon} ${selected.name}` : filter.q ? "Search results" : filter.kind === "ai_conversation" ? "Conversations" : filter.kind === "ai_output" ? "Outputs" : "All links"}
            {links && filtered && <span className="ml-2 text-sm font-normal text-muted-foreground">{links.total} found</span>}
          </h1>
          {filter.q && (
            <select
              aria-label="Sort by"
              value={filter.sort}
              onChange={(e) => show({ sort: e.target.value as "relevance" | "date" })}
              className={secondary}
            >
              <option value="relevance">Most relevant</option>
              <option value="date">Newest</option>
            </select>
          )}
          <select
            aria-label="Filter by status"
            value={filter.status ?? ""}
            onChange={(e) => show({ status: (e.target.value || undefined) as LinkStatus | undefined })}
            className={`${secondary} capitalize`}
          >
            <option value="">All statuses</option>
            {LINK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            onClick={() => show({ favorite: !filter.favorite })}
            aria-pressed={filter.favorite}
            className={filter.favorite ? `${secondary} !border-warning !bg-warning-soft` : secondary}
          >
            ★ Favorites
          </button>
          <button onClick={() => setDialog({ type: "add-link" })} disabled={!collections} className={primary}>
            Add link
          </button>
        </div>

        {error && (
          <div role="alert" className="mb-4 flex items-center gap-3 rounded-md bg-danger-soft p-3 text-sm text-danger">
            {error}
            {upgrade ? (
              <NextLink href="/pricing" className="font-medium underline">
                See plans
              </NextLink>
            ) : (
              <button onClick={reload} className="font-medium underline">
                Retry
              </button>
            )}
          </div>
        )}

        {notice && (
          <p role="status" className="mb-4 rounded-md bg-warning-soft p-3 text-sm text-warning">
            {notice}
          </p>
        )}

        {/* The minimum height stops the cards jumping when the buttons appear. */}
        {links && links.items.length > 0 && (
          <div className="mb-3 flex min-h-10 flex-wrap items-center gap-2 text-sm">
            <label className="mr-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedLinks.length === links.items.length}
                onChange={(e) => select(e.target.checked ? links.items.map((l) => l.id) : [])}
                className="size-4 accent-primary"
              />
              {selectedLinks.length ? `${selectedLinks.length} selected` : "Select all on this page"}
            </label>
            {selectedLinks.length > 0 && (
              <>
                <button onClick={() => setDialog({ type: "bulk-tags", mode: "add" })} className={secondary}>
                  Add tags
                </button>
                <button onClick={() => setDialog({ type: "bulk-tags", mode: "remove" })} className={secondary}>
                  Remove tags
                </button>
                <button onClick={() => setDialog({ type: "bulk-move" })} className={secondary}>
                  Move
                </button>
                <button onClick={() => setDialog({ type: "bulk-delete" })} className={`${secondary} text-danger`}>
                  Delete
                </button>
              </>
            )}
          </div>
        )}

        {!links && !error && (
          <div role="status" aria-label="Loading links" className={grid}>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl bg-muted-strong" />
            ))}
          </div>
        )}

        {links && links.items.length === 0 && (
          <div className="rounded-xl border border-dashed border-input p-10 text-center">
            <p className="font-semibold">{filter.q ? `No results for “${filter.q}”` : filtered ? "No links match these filters" : "No links here yet"}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {filter.q
                ? "Search matches whole words. Try a different word or clear the filters."
                : filtered
                  ? "Try removing a tag or status, or turn off Favorites."
                  : filter.kind ? "Use Add link to save one from any AI tool." : "Paste a URL to save your first one."}
            </p>
            {filtered ? (
              <button onClick={() => show({ q: "", status: undefined, favorite: false, tags: [], tagMatch: "any" })} className={`${secondary} mt-4`}>
                Clear filters
              </button>
            ) : (
              <button onClick={() => setDialog({ type: "add-link" })} className={`${primary} mt-4`}>
                Add link
              </button>
            )}
          </div>
        )}

        {links && links.items.length > 0 && (
          <>
            <div className={grid}>
              {links.items.map((link) => (
                <LinkCard
                  key={link.id}
                  link={link}
                  collection={filter.collectionId ? undefined : byId.get(link.collectionId)}
                  query={filter.q}
                  activeTags={filter.tags}
                  selected={selectedLinks.some((l) => l.id === link.id)}
                  onSelect={() => toggleSelected(link.id)}
                  onTag={toggleTag}
                  onFavorite={() => act(() => api("PATCH", `/links/${link.id}/favorite`))}
                  onStatus={(status) => act(() => api("PATCH", `/links/${link.id}/status`, { status }))}
                  onReadLater={() => act(() => api(link.readLater ? "DELETE" : "PUT", `/links/${link.id}/read-later`))}
                  onEdit={() => setDialog({ type: "edit-link", link })}
                  onQr={() => setDialog({ type: "qr", link })}
                  onDelete={() => setDialog({ type: "delete-link", link })}
                />
              ))}
            </div>
            {links.totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-4 text-sm">
                <button disabled={links.page <= 1} onClick={() => show({ page: links.page - 1 })} className={secondary}>
                  Previous
                </button>
                <span>
                  Page {links.page} of {links.totalPages}
                </span>
                <button disabled={links.page >= links.totalPages} onClick={() => show({ page: links.page + 1 })} className={secondary}>
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>
      )}

      {dialog?.type === "add-link" && collections && (
        <AddLinkDialog
          collections={collections}
          tagNames={tagNames}
          defaultCollectionId={filter.collectionId ?? collections.find((c) => c.isDefault)?.id}
          defaultReadLater={filter.view === "later"}
          defaultKind={filter.view ? "link" : filter.kind}
          onClose={close}
          onSaved={() => {
            update({ page: 1 }, "replace");
            done();
          }}
        />
      )}
      {dialog?.type === "edit-link" && collections && (
        <EditLinkDialog link={dialog.link} collections={collections} tagNames={tagNames} onClose={close} onSaved={done} />
      )}
      {dialog?.type === "qr" && <QrDialog link={dialog.link} onClose={close} />}
      {dialog?.type === "delete-link" && (
        <ConfirmDialog
          title="Delete link?"
          message={`"${dialog.link.title}" will be permanently deleted.`}
          onClose={close}
          onConfirm={async () => {
            await api("DELETE", `/links/${dialog.link.id}`);
            done();
          }}
        />
      )}
      {dialog?.type === "collection" && collections && (
        <CollectionDialog
          collection={dialog.collection}
          collections={collections}
          onClose={close}
          onSaved={done}
          onDelete={() => dialog.collection && setDialog({ type: "delete-collection", collection: dialog.collection })}
        />
      )}
      {dialog?.type === "edit-tag" && (
        <EditTagDialog
          tag={dialog.tag}
          onClose={close}
          onDelete={() => setDialog({ type: "delete-tag", tag: dialog.tag })}
          onRenamed={(name) => {
            const next = filter.tags.map((t) => (t === dialog.tag.name ? name : t));
            update({ tags: [...new Set(next)] }, "replace");
            done();
          }}
        />
      )}
      {dialog?.type === "delete-tag" && (
        <ConfirmDialog
          title={`Delete tag "${dialog.tag.name}"?`}
          message={`It is removed from ${dialog.tag.count} ${dialog.tag.count === 1 ? "link" : "links"}. The links are kept.`}
          onClose={close}
          onConfirm={async () => {
            await api("DELETE", `/tags?name=${encodeURIComponent(dialog.tag.name)}`);
            update({ tags: filter.tags.filter((t) => t !== dialog.tag.name) }, "replace");
            done();
          }}
        />
      )}
      {dialog?.type === "bulk-tags" && (
        <BulkTagDialog
          mode={dialog.mode}
          links={selectedLinks}
          allTags={tags}
          onClose={close}
          onDone={(skipped) => {
            setNotice(skipped ? `${skipped} of the links would have had more than 20 tags, so they were not changed.` : "");
            bulkDone();
          }}
        />
      )}
      {dialog?.type === "bulk-move" && collections && (
        <MoveDialog links={selectedLinks} collections={collections} onClose={close} onDone={bulkDone} />
      )}
      {dialog?.type === "bulk-delete" && (
        <ConfirmDialog
          title={`Delete ${selectedLinks.length} ${selectedLinks.length === 1 ? "link" : "links"}?`}
          message="The selected links will be permanently deleted."
          onClose={close}
          onConfirm={async () => {
            await api("POST", "/links/bulk-delete", { linkIds: selectedLinks.map((l) => l.id) });
            bulkDone();
          }}
        />
      )}
      {dialog?.type === "delete-collection" && (
        <ConfirmDialog
          title={`Delete "${dialog.collection.name}"?`}
          message="Its links move to Unsorted. Any sub-collections move to the top level."
          onClose={close}
          onConfirm={async () => {
            await api("DELETE", `/collections/${dialog.collection.id}`);
            if (filter.collectionId === dialog.collection.id) show({ collectionId: undefined });
            done();
          }}
        />
      )}
    </div>
    </>
  );
}
