"use client";

import { detectPlatform, PLATFORMS } from "@linkpocket/shared";
import type { ReactNode } from "react";
import { PURPOSES, WORK_STATUSES, type AiDetails, type Kind } from "@/lib/types";
import { control } from "../library/ui";
import { PLATFORM_NAMES, words } from "./labels";

/** The fields only AI items have. Form names match the API's. */
export function AiFields({
  kind,
  url,
  ai,
  fieldError,
}: {
  kind: Kind;
  url: string;
  ai?: AiDetails | null;
  fieldError: (name: string) => ReactNode;
}) {
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <label className="block flex-1">
          Platform
          <select name="platform" defaultValue={ai?.platform ?? ""} className={control}>
            {!ai && <option value="">From the URL ({PLATFORM_NAMES[detectPlatform(url)]})</option>}
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {PLATFORM_NAMES[p]}
              </option>
            ))}
          </select>
        </label>
        <label className="block flex-1">
          Purpose
          <select name="purpose" defaultValue={ai?.purpose ?? "other"} className={control}>
            {PURPOSES.map((p) => (
              <option key={p} value={p}>
                {words(p)}
              </option>
            ))}
          </select>
        </label>
        <label className="block flex-1">
          Work status
          <select name="workStatus" defaultValue={ai?.workStatus ?? "open"} className={control}>
            {WORK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {words(s)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block">
        Summary
        <textarea name="summary" rows={2} maxLength={1000} defaultValue={ai?.summary} className={control} />
      </label>
      {kind === "ai_output" && (
        <label className="block">
          Output text (up to 20 KB)
          <textarea name="content" rows={5} maxLength={20480} defaultValue={ai?.content} className={control} />
        </label>
      )}
      {fieldError("ai")}
    </>
  );
}
