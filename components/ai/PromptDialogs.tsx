"use client";

import { fillTemplate, PLATFORMS, type Platform } from "@linkpocket/shared";
import { useState } from "react";
import { api, toApiError } from "@/lib/api";
import type { Collection, Prompt } from "@/lib/types";
import { TagInput } from "../library/TagInput";
import { control, Form, Modal, primary, secondary } from "../library/ui";
import { PLATFORM_NAMES } from "./labels";

export function PromptDialog({
  prompt,
  projects,
  tagNames,
  defaultProjectId,
  onClose,
  onSaved,
}: {
  /** Undefined when creating. */
  prompt?: Prompt;
  projects: Collection[];
  tagNames: string[];
  defaultProjectId?: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  return (
    <Modal title={prompt ? "Edit prompt" : "New prompt"} onClose={onClose}>
      <Form
        submitLabel={prompt ? "Save changes" : "Save prompt"}
        onCancel={onClose}
        onSubmit={async ({ tags, collectionId, body, ...values }) => {
          const data = { ...values, body: body!.replace(/\r\n/g, "\n"), tags: JSON.parse(tags!), collectionId: collectionId || null };
          if (prompt) await api("PATCH", `/prompts/${prompt.id}`, data);
          else await api("POST", "/prompts", data);
          onSaved();
        }}
      >
        {(fieldError) => (
          <>
            <label className="block">
              Title
              <input name="title" required maxLength={200} defaultValue={prompt?.title} autoFocus className={control} />
              {fieldError("title")}
            </label>
            <label className="block">
              Prompt
              <textarea name="body" required rows={6} maxLength={20480} defaultValue={prompt?.body} className={control} />
              <span className="mt-1 block font-normal text-muted-foreground">Write {"{{name}}"} where you want to fill something in.</span>
              {fieldError("body")}
            </label>
            <TagInput label="Tags" name="tags" defaultValue={prompt?.tags} suggestions={tagNames} />
            {fieldError("tags")}
            <div className="flex gap-3">
              <label className="block flex-1">
                Best on
                <select name="platformHint" defaultValue={prompt?.platformHint ?? "other"} className={control}>
                  {PLATFORMS.map((p: Platform) => (
                    <option key={p} value={p}>
                      {p === "other" ? "Any" : PLATFORM_NAMES[p]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block flex-1">
                Project
                <select name="collectionId" defaultValue={prompt?.collectionId ?? defaultProjectId ?? ""} className={control}>
                  <option value="">None</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.icon} {p.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </>
        )}
      </Form>
    </Modal>
  );
}

/** Fills in the variables, copies the result and records the use. */
export function UsePromptDialog({ prompt, onClose, onUsed }: { prompt: Prompt; onClose: () => void; onUsed: () => void }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const filled = fillTemplate(prompt.body, Object.fromEntries(prompt.variables.map((name) => [name, values[name] ?? ""])));

  async function copy() {
    setError("");
    try {
      await navigator.clipboard.writeText(filled);
    } catch {
      return setError("The browser would not copy. Select the text below and copy it yourself.");
    }
    setCopied(true);
    try {
      await api("POST", `/prompts/${prompt.id}/use`);
      onUsed();
    } catch (err) {
      setError(toApiError(err).message);
    }
  }

  return (
    <Modal title={`Use “${prompt.title}”`} onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          copy();
        }}
        className="space-y-3 text-sm font-medium"
      >
        {prompt.variables.map((name, index) => (
          <label key={name} className="block">
            {name}
            <textarea
              rows={1}
              autoFocus={index === 0}
              value={values[name] ?? ""}
              onChange={(e) => {
                setValues({ ...values, [name]: e.target.value });
                setCopied(false);
              }}
              className={control}
            />
          </label>
        ))}
        <label className="block">
          Result
          <textarea readOnly rows={6} value={filled} className={`${control} font-normal`} />
        </label>
        {error && (
          <p role="alert" className="font-normal text-danger">
            {error}
          </p>
        )}
        <p role="status" className="font-normal text-success">
          {copied ? "Copied to the clipboard." : ""}
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={secondary}>
            Close
          </button>
          <button className={primary}>Copy</button>
        </div>
      </form>
    </Modal>
  );
}
