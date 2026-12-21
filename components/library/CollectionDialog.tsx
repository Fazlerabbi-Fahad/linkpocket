"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Collection } from "@/lib/types";
import { Form, Modal, button, control } from "./ui";

export function CollectionDialog({
  collection,
  collections,
  onClose,
  onSaved,
  onDelete,
  defaultType = "folder",
}: {
  /** Undefined when creating. */
  collection?: Collection;
  collections: Collection[];
  onClose: () => void;
  onSaved: () => void;
  onDelete: () => void;
  defaultType?: Collection["type"];
}) {
  const hasChildren = Boolean(collection) && collections.some((c) => c.parentId === collection?.id);
  const parents = collections.filter((c) => !c.parentId && !c.isDefault && c.id !== collection?.id);
  const locked = collection?.isDefault;
  const [type, setType] = useState(collection?.type ?? defaultType);
  const noun = type === "project" ? "project" : "collection";

  return (
    <Modal title={collection ? `Edit ${noun}` : `New ${noun}`} onClose={onClose}>
      <Form
        submitLabel={collection ? "Save changes" : "Create"}
        onCancel={onClose}
        onSubmit={async ({ parentId, ...values }) => {
          // Disabled fields are absent from the form values.
          const body = { ...values, ...(parentId !== undefined && { parentId: parentId || null }) };
          if (collection) await api("PATCH", `/collections/${collection.id}`, body);
          else await api("POST", "/collections", body);
          onSaved();
        }}
        extra={
          collection &&
          !collection.isDefault && (
            <button type="button" onClick={onDelete} className={`${button} text-danger hover:bg-danger-soft`}>
              Delete
            </button>
          )
        }
      >
        {(fieldError) => (
          <>
            <label className="block">
              Name
              <input name="name" required maxLength={60} defaultValue={collection?.name} disabled={locked} autoFocus className={control} />
              {fieldError("name")}
            </label>
            {!locked && (
              <div className="flex gap-3">
                <label className="block flex-1">
                  Type
                  <select name="type" value={type} onChange={(e) => setType(e.target.value as Collection["type"])} className={control}>
                    <option value="folder">Folder</option>
                    <option value="project">Project</option>
                  </select>
                </label>
                {type === "project" && (
                  <label className="block flex-1">
                    Status
                    <select name="projectStatus" defaultValue={collection?.projectStatus ?? "active"} className={control}>
                      <option value="active">Active</option>
                      <option value="paused">Paused</option>
                      <option value="done">Done</option>
                    </select>
                  </label>
                )}
              </div>
            )}
            <label className="block">
              Description
              <input name="description" maxLength={300} defaultValue={collection?.description} className={control} />
              {fieldError("description")}
            </label>
            <div className="flex gap-3">
              <label className="block flex-1">
                Icon (emoji)
                <input name="icon" required maxLength={16} defaultValue={collection?.icon ?? "📁"} className={control} />
                {fieldError("icon")}
              </label>
              <label className="block">
                Colour
                <input name="color" type="color" defaultValue={collection?.color ?? "#6366f1"} className={`${control} h-[38px] w-20 p-1`} />
              </label>
            </div>
            <label className="block">
              Inside
              <select name="parentId" defaultValue={collection?.parentId ?? ""} disabled={locked || hasChildren} className={control}>
                <option value="">Top level</option>
                {parents.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.icon} {p.name}
                  </option>
                ))}
              </select>
              {hasChildren && (
                <span className="mt-1 block font-normal text-muted-foreground">Has sub-collections, so it stays at the top level.</span>
              )}
            </label>
          </>
        )}
      </Form>
    </Modal>
  );
}
