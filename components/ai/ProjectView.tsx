"use client";

import { useState } from "react";
import { CollectionDialog } from "../library/CollectionDialog";
import { AddLinkDialog } from "../library/LinkDialogs";
import { primary, secondary } from "../library/ui";
import { words } from "./labels";
import { PromptDialog } from "./PromptDialogs";
import { Timeline } from "./Timeline";
import { useWorkspace } from "./useWorkspace";

export function ProjectView({ id }: { id: string }) {
  const { collections, projects, error, version, reload } = useWorkspace();
  const [dialog, setDialog] = useState<"item" | "prompt" | "edit">();
  const project = projects.find((p) => p.id === id);
  const done = () => {
    setDialog(undefined);
    reload();
  };

  if (error) return <p role="alert">{error}</p>;
  if (!project) return <p role="status">{collections.length ? "Project not found." : "Loading…"}</p>;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h1>
            {project.icon} {project.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {words(project.projectStatus)}
            {project.description && ` · ${project.description}`}
          </p>
        </div>
        <button onClick={() => setDialog("edit")} className={secondary}>
          Edit project
        </button>
        <button onClick={() => setDialog("prompt")} className={secondary}>
          New prompt
        </button>
        <button onClick={() => setDialog("item")} className={primary}>
          Add item
        </button>
      </div>
      <Timeline path={`/projects/${id}/timeline`} version={version} />
      {dialog === "item" && (
        <AddLinkDialog
          collections={collections}
          tagNames={[]}
          defaultCollectionId={id}
          defaultKind="ai_conversation"
          onClose={() => setDialog(undefined)}
          onSaved={done}
        />
      )}
      {dialog === "prompt" && (
        <PromptDialog projects={projects} tagNames={[]} defaultProjectId={id} onClose={() => setDialog(undefined)} onSaved={done} />
      )}
      {dialog === "edit" && (
        <CollectionDialog
          collection={project}
          collections={collections}
          onClose={() => setDialog(undefined)}
          onSaved={done}
          // Deleting is offered in the library, where its links can be seen.
          onDelete={() => window.location.assign(`/dashboard?collection=${id}`)}
        />
      )}
    </>
  );
}
