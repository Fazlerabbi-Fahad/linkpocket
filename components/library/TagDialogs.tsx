"use client";

import { api } from "@/lib/api";
import type { Collection, Link, TagCount } from "@/lib/types";
import { TagInput } from "./TagInput";
import { CollectionSelect, Form, Modal, button, control } from "./ui";

/** Rename a tag everywhere, or start deleting it. */
export function EditTagDialog({
  tag,
  onClose,
  onRenamed,
  onDelete,
}: {
  tag: TagCount;
  onClose: () => void;
  onRenamed: (name: string) => void;
  onDelete: () => void;
}) {
  return (
    <Modal title="Edit tag" onClose={onClose}>
      <Form
        submitLabel="Rename"
        onCancel={onClose}
        onSubmit={async ({ name }) => {
          const to = name.trim().replace(/\s+/g, " ").toLowerCase();
          if (to === tag.name) return onClose();
          await api("PATCH", "/tags", { from: tag.name, to });
          onRenamed(to);
        }}
        extra={
          <button type="button" onClick={onDelete} className={`${button} text-danger hover:bg-danger-soft`}>
            Delete
          </button>
        }
      >
        {(fieldError) => (
          <label className="block">
            Name
            <input name="name" required maxLength={30} pattern="[^,]+" title="Commas are not allowed" defaultValue={tag.name} autoFocus className={control} />
            {fieldError("to")}
            <span className="mt-1 block font-normal text-muted-foreground">Renaming to an existing tag merges the two.</span>
          </label>
        )}
      </Form>
    </Modal>
  );
}

export function BulkTagDialog({
  mode,
  links,
  allTags,
  onClose,
  onDone,
}: {
  mode: "add" | "remove";
  links: Link[];
  allTags: TagCount[];
  onClose: () => void;
  onDone: (skipped: number) => void;
}) {
  const count = links.length;
  // Only tags that are actually on the selection can be removed.
  const suggestions = mode === "add" ? allTags.map((t) => t.name) : [...new Set(links.flatMap((l) => l.tags))];
  const noun = count === 1 ? "link" : "links";

  return (
    <Modal title={mode === "add" ? `Add tags to ${count} ${noun}` : `Remove tags from ${count} ${noun}`} onClose={onClose}>
      <Form
        submitLabel={mode === "add" ? "Add tags" : "Remove tags"}
        onCancel={onClose}
        onSubmit={async (values) => {
          const tags: string[] = JSON.parse(values.tags);
          if (!tags.length) return onClose();
          const result = await api<{ skipped: number }>("POST", "/tags/bulk", {
            linkIds: links.map((l) => l.id),
            [mode]: tags,
          });
          onDone(result.skipped);
        }}
      >
        {(fieldError) => (
          <>
            <TagInput label="Tags" name="tags" suggestions={suggestions} autoFocus />
            {fieldError(mode)}
          </>
        )}
      </Form>
    </Modal>
  );
}

export function MoveDialog({
  links,
  collections,
  onClose,
  onDone,
}: {
  links: Link[];
  collections: Collection[];
  onClose: () => void;
  onDone: () => void;
}) {
  return (
    <Modal title={`Move ${links.length} ${links.length === 1 ? "link" : "links"}`} onClose={onClose}>
      <Form
        submitLabel="Move"
        onCancel={onClose}
        onSubmit={async ({ collectionId }) => {
          await api("POST", "/links/move", { linkIds: links.map((l) => l.id), collectionId });
          onDone();
        }}
      >
        {() => <CollectionSelect collections={collections} />}
      </Form>
    </Modal>
  );
}
