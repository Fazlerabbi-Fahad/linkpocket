"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { AiDetails, Collection, Kind, Link, LinkPage } from "@/lib/types";
import { AiFields } from "../ai/AiFields";
import { KIND_NAMES } from "../ai/labels";
import { TagInput } from "./TagInput";
import { CollectionSelect, Form, Modal, control, primary, secondary } from "./ui";

type Props = { collections: Collection[]; tagNames: string[]; onClose: () => void; onSaved: () => void };

const TYPES: [Kind, string][] = [
  ["link", "Link"],
  ["ai_conversation", "AI conversation"],
  ["ai_output", "AI output"],
];

const lf = (value: string) => value.replace(/\r\n/g, "\n");

export function AddLinkDialog({
  collections,
  tagNames,
  defaultCollectionId,
  defaultReadLater,
  defaultKind = "link",
  onClose,
  onSaved,
}: Props & { defaultCollectionId?: string; defaultReadLater?: boolean; defaultKind?: Kind }) {
  const [kind, setKind] = useState<Kind>(defaultKind);
  const [url, setUrl] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [conversations, setConversations] = useState<Link[]>([]);

  useEffect(() => {
    if (kind !== "ai_output") return;
    api<LinkPage>("GET", "/links?kind=ai_conversation&limit=100")
      .then((data) => setConversations(data.items))
      .catch(() => {
        // The source is optional; the address can be typed instead.
      });
  }, [kind]);

  const output = kind === "ai_output";

  return (
    <Modal title="Add to library" onClose={onClose}>
      <Form
        submitLabel="Save"
        pendingLabel={kind === "link" ? "Reading page…" : "Saving…"}
        onCancel={onClose}
        onSubmit={async (v) => {
          await api("POST", "/links", {
            kind,
            url: v.url || undefined,
            title: v.title || undefined,
            collectionId: v.collectionId,
            tags: JSON.parse(v.tags!),
            notes: v.notes,
            ...(kind === "link"
              ? { readLater: v.readLater === "on" }
              : {
                  ai: {
                    platform: v.platform || undefined,
                    purpose: v.purpose,
                    workStatus: v.workStatus,
                    summary: lf(v.summary!),
                    ...(output && { content: lf(v.content!), sourceConversationId: v.sourceConversationId || undefined }),
                  },
                }),
          });
          onSaved();
        }}
      >
        {(fieldError) => (
          <>
            <div role="radiogroup" aria-label="Type" className="flex gap-1">
              {TYPES.map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={kind === value}
                  onClick={() => setKind(value)}
                  className={kind === value ? primary : secondary}
                >
                  {label}
                </button>
              ))}
            </div>
            {output && conversations.length > 0 && (
              <label className="block">
                From conversation
                <select name="sourceConversationId" value={sourceId} onChange={(e) => setSourceId(e.target.value)} className={control}>
                  <option value="">Not in the library</option>
                  {conversations.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="block">
              {output ? "Conversation URL" : "URL"}
              {output && sourceId && " (taken from the conversation if empty)"}
              {/* type="text" so that "example.com" is accepted; the API adds https://. */}
              <input
                name="url"
                type="text"
                inputMode="url"
                required={!(output && sourceId)}
                maxLength={2048}
                autoFocus
                placeholder="https://"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className={control}
              />
              {fieldError("url")}
            </label>
            {kind !== "link" && (
              <>
                <label className="block">
                  Title
                  <input name="title" maxLength={300} className={control} />
                  {fieldError("title")}
                </label>
                <AiFields kind={kind} url={url} fieldError={fieldError} />
              </>
            )}
            <CollectionSelect collections={collections} defaultValue={defaultCollectionId} />
            <TagInput label="Tags" name="tags" suggestions={tagNames} />
            {fieldError("tags")}
            <label className="block">
              Notes
              <textarea name="notes" rows={2} maxLength={5000} className={control} />
              {fieldError("notes")}
            </label>
            {kind === "link" && (
              <label className="flex items-center gap-2">
                <input name="readLater" type="checkbox" defaultChecked={defaultReadLater} className="size-4 accent-primary" />
                Read later
              </label>
            )}
          </>
        )}
      </Form>
    </Modal>
  );
}

export function EditLinkDialog({ link, collections, tagNames, onClose, onSaved }: Props & { link: Link }) {
  return (
    <Modal title={`Edit ${KIND_NAMES[link.kind].toLowerCase()}`} onClose={onClose}>
      <Form
        submitLabel="Save changes"
        onCancel={onClose}
        onSubmit={async (values) => {
          // Send only what changed, so a new URL can bring in its own title and description.
          // Form values use CRLF line breaks; the stored text uses LF.
          const { tags, platform, purpose, workStatus, summary, content, ...text } = values;
          const changes: Record<string, unknown> = Object.fromEntries(
            Object.entries(text)
              .map(([key, value]) => [key, lf(value)])
              .filter(([key, value]) => value !== link[key as keyof Link]),
          );
          if (tags !== JSON.stringify(link.tags)) changes.tags = JSON.parse(tags!);
          if (link.ai) {
            const ai = Object.entries({ platform, purpose, workStatus, summary, content })
              .filter(([, value]) => value !== undefined)
              .map(([key, value]) => [key, lf(value!)])
              .filter(([key, value]) => value !== link.ai![key as keyof AiDetails]);
            if (ai.length) changes.ai = Object.fromEntries(ai);
          }
          if (Object.keys(changes).length) await api("PATCH", `/links/${link.id}`, changes);
          onSaved();
        }}
      >
        {(fieldError) => (
          <>
            <label className="block">
              URL
              <input name="url" type="text" inputMode="url" required maxLength={2048} defaultValue={link.url} className={control} />
              {fieldError("url")}
            </label>
            <label className="block">
              Title
              <input name="title" required maxLength={300} defaultValue={link.title} className={control} />
              {fieldError("title")}
            </label>
            <label className="block">
              Description
              <textarea name="description" rows={2} maxLength={1000} defaultValue={link.description} className={control} />
              {fieldError("description")}
            </label>
            {link.kind !== "link" && <AiFields kind={link.kind} url={link.url} ai={link.ai} fieldError={fieldError} />}
            <CollectionSelect collections={collections} defaultValue={link.collectionId} />
            <TagInput label="Tags" name="tags" defaultValue={link.tags} suggestions={tagNames} />
            {fieldError("tags")}
            <label className="block">
              Notes
              <textarea name="notes" rows={3} maxLength={5000} defaultValue={link.notes} className={control} />
              {fieldError("notes")}
            </label>
          </>
        )}
      </Form>
    </Modal>
  );
}
