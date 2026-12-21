"use client";

import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { api, toApiError } from "@/lib/api";
import type { ImportJob, ImportPreview, ImportSource } from "@/lib/types";
import { primary, secondary } from "../library/ui";

const MAX_BYTES = 10 * 1024 * 1024;
const POLL_MS = 1000;

const SOURCES: Record<ImportSource, string> = {
  bookmarks: "Browser bookmarks",
  pocket: "Pocket export",
  raindrop: "Raindrop CSV",
  csv: "CSV file",
  linkpocket: "LinkPocket backup",
};

const EXPORTS = [
  { format: "html", label: "Bookmarks HTML", hint: "For any browser" },
  { format: "csv", label: "CSV", hint: "For spreadsheets" },
  { format: "json", label: "JSON", hint: "Everything, for scripts" },
];

const isActive = (job?: ImportJob) => job?.status === "pending" || job?.status === "running";
const plural = (n: number, word: string) => `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;
const form = (file: File) => {
  const data = new FormData();
  data.append("file", file);
  return data;
};

export function ImportExport() {
  const [jobs, setJobs] = useState<ImportJob[] | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  // The import started or found running on this visit, shown in full.
  const [currentId, setCurrentId] = useState<string>();
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const { items } = await api<{ items: ImportJob[] }>("GET", "/import");
      setJobs(items);
      const running = items.find(isActive);
      if (running) setCurrentId(running.id);
    } catch (err) {
      setError(toApiError(err).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const current = jobs?.find((j) => j.id === currentId);
  const running = isActive(current);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(load, POLL_MS);
    return () => clearInterval(timer);
  }, [running, load]);

  // A file dropped outside the box would otherwise replace the page.
  useEffect(() => {
    const block = (event: Event) => event.preventDefault();
    window.addEventListener("dragover", block);
    window.addEventListener("drop", block);
    return () => {
      window.removeEventListener("dragover", block);
      window.removeEventListener("drop", block);
    };
  }, []);

  function reset() {
    setFile(null);
    setPreview(null);
    setError("");
    if (input.current) input.current.value = "";
  }

  async function choose(next?: File) {
    if (!next || busy || running) return;
    reset();
    if (next.size > MAX_BYTES) return setError("The file is larger than 10 MB.");
    setFile(next);
    setBusy(true);
    try {
      setPreview(await api<ImportPreview>("POST", "/import/preview", form(next)));
    } catch (err) {
      setFile(null);
      setError(toApiError(err).message);
    } finally {
      setBusy(false);
    }
  }

  async function start() {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const { job } = await api<{ job: ImportJob }>("POST", "/import", form(file));
      setCurrentId(job.id);
      setJobs((all) => [job, ...(all ?? [])]);
      reset();
    } catch (err) {
      setError(toApiError(err).message);
    } finally {
      setBusy(false);
    }
  }

  async function cancel(id: string) {
    try {
      await api("POST", `/import/${id}/cancel`);
    } catch (err) {
      setError(toApiError(err).message);
    }
    load();
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    choose(event.dataTransfer.files[0]);
  }

  return (
    <main className="space-y-8 py-6">
      <section aria-labelledby="import-heading" className="space-y-4">
        <h1 id="import-heading">
          Import
        </h1>
        <p className="text-sm text-muted-foreground">
          Bookmarks HTML from Chrome, Firefox, Edge or Safari, a Pocket export, a Raindrop CSV, or any CSV with a url
          column (title, tags, notes and collection are optional), or a LinkPocket JSON backup. Up to 10 MB.
        </p>

        {!running && !preview && (
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`block cursor-pointer rounded-xl border-2 border-dashed p-10 text-center focus-within:ring-2 focus-within:ring-ring ${dragging ? "border-primary bg-accent" : "border-input bg-card"}`}
          >
            <span className="font-semibold">{busy ? "Reading the file…" : "Drop a file here, or click to choose"}</span>
            <input
              ref={input}
              type="file"
              accept=".html,.htm,.csv,.json"
              disabled={busy}
              onChange={(e) => choose(e.target.files?.[0])}
              className="sr-only"
            />
          </label>
        )}

        {error && (
          <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
            {error}
          </p>
        )}

        {preview && file && (
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <h2 className="break-all text-base font-medium">{file.name}</h2>
            <p className="text-sm text-muted-foreground">{SOURCES[preview.source]}</p>
            <p className="mt-3 text-lg">
              {plural(preview.links, "link")}{preview.prompts > 0 && `, ${plural(preview.prompts, "prompt")}`} and {plural(preview.collections, "collection")} found
            </p>
            <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground">
              {preview.duplicates > 0 && <li>{plural(preview.duplicates, "repeated link")} in the file will be skipped</li>}
              {preview.invalid > 0 && (
                <li>{plural(preview.invalid, "entry")} without a valid web address will be skipped</li>
              )}
              <li>Links you have already saved are skipped</li>
            </ul>
            {preview.room !== null && preview.links > preview.room && (
              <p className="mt-3 rounded-md bg-warning-soft p-3 text-sm text-warning">
                Your plan has room for {plural(preview.room, "more link")}. The rest will not be imported.
              </p>
            )}
            <div className="mt-4 flex gap-2">
              <button onClick={start} disabled={busy || !(preview.links || preview.prompts)} className={primary}>
                {busy ? "Starting…" : "Import"}
              </button>
              <button onClick={reset} disabled={busy} className={secondary}>
                Choose another file
              </button>
            </div>
          </div>
        )}

        {current && !preview && <JobStatus job={current} onCancel={() => cancel(current.id)} />}
      </section>

      <section aria-labelledby="export-heading" className="space-y-3">
        <h2 id="export-heading">
          Export
        </h2>
        <p className="text-sm text-muted-foreground">Downloads all your links. Only JSON includes AI outputs and prompts.</p>
        <div className="flex flex-wrap gap-3">
          {EXPORTS.map(({ format, label, hint }) => (
            <a key={format} href={`/api/export?format=${format}`} download className={`${secondary} text-center`}>
              <span className="block font-medium">{label}</span>
              <span className="block text-sm text-muted-foreground">{hint}</span>
            </a>
          ))}
        </div>
      </section>

      <section aria-labelledby="history-heading" className="space-y-3">
        <h2 id="history-heading">
          Past imports
        </h2>
        {!jobs && !error && <p role="status">Loading…</p>}
        {jobs && !jobs.length && <p className="text-sm text-muted-foreground">None yet.</p>}
        <ul className="divide-y divide-border text-sm">
          {jobs?.map((job) => (
            <li key={job.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="break-all">
                {job.fileName || SOURCES[job.source]}
                <span className="ml-2 text-muted-foreground">{new Date(job.createdAt).toLocaleString()}</span>
              </span>
              <span className="text-muted-foreground">
                <span className="capitalize">{job.status}</span> · {job.totals.imported.toLocaleString()} imported
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

const HEADINGS: Record<ImportJob["status"], string> = {
  pending: "Waiting to start…",
  running: "Importing…",
  done: "Import finished",
  failed: "Import failed",
  cancelled: "Import cancelled",
};

function JobStatus({ job, onCancel }: { job: ImportJob; onCancel: () => void }) {
  const { found, processed, imported, duplicates, invalid, overLimit } = job.totals;
  const percent = job.status === "done" ? 100 : found ? Math.round((processed / found) * 100) : 0;

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <h2 role="status" className="text-base font-medium">
        {HEADINGS[job.status]}
      </h2>
      <div
        role="progressbar"
        aria-label="Import progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-2 h-2 overflow-hidden rounded bg-muted"
      >
        <div className="h-full bg-link transition-all" style={{ width: `${percent}%` }} />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        {[
          ["Imported", imported],
          ["Already saved or repeated", duplicates],
          ["Invalid", invalid],
          ["Over plan limit", overLimit],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-lg font-semibold">{value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
      {job.errors.length > 0 && (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer">Problems ({job.errors.length})</summary>
          <ul className="mt-2 max-h-48 overflow-auto text-muted-foreground">
            {job.errors.map((e, i) => (
              <li key={i} className="break-all">
                {e.row ? `Entry ${e.row}: ` : ""}
                {e.reason}
                {e.url && ` (${e.url})`}
              </li>
            ))}
          </ul>
        </details>
      )}
      {isActive(job) ? (
        <button onClick={onCancel} className={`${secondary} mt-3`}>
          Cancel import
        </button>
      ) : (
        <>
        {job.totals.prompts > 0 && <p className="mt-3 text-sm text-muted-foreground">{plural(job.totals.prompts, "prompt")} imported.</p>}
        {imported > 0 && <p className="mt-3 text-sm text-muted-foreground">Page previews are filled in gradually.</p>}
        </>
      )}
    </div>
  );
}
