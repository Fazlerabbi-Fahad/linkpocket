"use client";

import NextLink from "next/link";
import { useState } from "react";
import { CollectionDialog } from "../library/CollectionDialog";
import { primary } from "../library/ui";
import { words } from "./labels";
import { useWorkspace } from "./useWorkspace";

export function ProjectList() {
  const { collections, projects, error, reload } = useWorkspace();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h1>Projects</h1>
        <button onClick={() => setCreating(true)} className={primary}>
          New project
        </button>
      </div>
      {error && (
        <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
          {error}
        </p>
      )}
      {!error && projects.length === 0 && (
        <p className="text-sm text-muted-foreground">
          A project holds links, conversations, outputs and prompts. You can also turn a collection into one.
        </p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {projects.map((p) => (
          <li key={p.id}>
            <NextLink href={`/ai/projects/${p.id}`} className="block h-full rounded-xl border border-border bg-card p-4 shadow-sm hover:border-primary">
              <span className="font-semibold">
                {p.icon} {p.name}
              </span>
              <span className="ml-2 text-xs text-muted-foreground">{words(p.projectStatus)}</span>
              {p.description && <span className="mt-1 block text-sm text-muted-foreground">{p.description}</span>}
              <span className="mt-2 block text-xs text-muted-foreground">
                {p.linkCount} saved {p.linkCount === 1 ? "item" : "items"}
              </span>
            </NextLink>
          </li>
        ))}
      </ul>
      {creating && (
        <CollectionDialog
          collections={collections}
          defaultType="project"
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            reload();
          }}
          onDelete={() => {}}
        />
      )}
    </>
  );
}
