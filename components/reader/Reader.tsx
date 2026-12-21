"use client";

import NextLink from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, toApiError } from "@/lib/api";
import type { Article, Link } from "@/lib/types";
import { QrDialog } from "../library/QrDialog";
import { useReadingProgress } from "./useReadingProgress";
import { THEMES, useReaderSettings } from "./useReaderSettings";

const POLL_MS = 2000;
const MAX_POLLS = 30;

type Data = { link: Link; article: Article | null };

export function Reader({ id }: { id: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [stalled, setStalled] = useState(false);
  const { settings, sizes, update } = useReaderSettings();
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let stale = false;
    let timer: ReturnType<typeof setTimeout>;
    let polls = 0;

    async function load() {
      try {
        const next = await api<Data>("GET", `/links/${id}/reader`);
        // Never extracted: do it now.
        if (!next.article) next.article = (await api<{ article: Article }>("POST", `/links/${id}/extract`)).article;
        if (stale) return;
        setData(next);
        setError("");
        if (next.article?.status !== "pending") return;
        if (++polls < MAX_POLLS) timer = setTimeout(load, POLL_MS);
        else setStalled(true);
      } catch (err) {
        if (!stale) setError(toApiError(err).message);
      }
    }
    load();

    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [id, attempt]);

  const reload = () => {
    setStalled(false);
    setAttempt((a) => a + 1);
  };

  async function extractAgain() {
    try {
      await api("POST", `/links/${id}/extract`);
      reload();
    } catch (err) {
      setError(toApiError(err).message);
    }
  }

  const link = data?.link;
  const article = data?.article;
  // Stored content is shown even while a refresh is running or after it failed.
  const ready = Boolean(article?.contentHtml);

  const onSaved = useCallback(
    (status: string) =>
      setData((d) => d && (d.link.status === status ? d : { ...d, link: { ...d.link, status: status as Link["status"] } })),
    [],
  );
  const progress = useReadingProgress(id, content, ready, link?.readProgress ?? 0, onSaved);
  const [qr, setQr] = useState(false);
  const theme = THEMES[settings.theme];

  return (
    <div className={`min-h-screen ${theme.page}`}>
      {qr && link && <QrDialog link={link} onClose={() => setQr(false)} />}
      <div
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={ready ? progress : 0}
        className="fixed inset-x-0 top-0 z-10 h-1"
      >
        <div className="h-full bg-link" style={{ width: `${ready ? progress : 0}%` }} />
      </div>

      <header className="mx-auto flex max-w-2xl flex-wrap items-center gap-2 px-4 pt-5 text-sm">
        <NextLink href={link?.readLater ? "/dashboard?view=later" : "/dashboard"} className="mr-auto underline-offset-2 hover:underline">
          ← Library
        </NextLink>
        {link && (
          <button onClick={() => setQr(true)} className={theme.button}>
            QR code
          </button>
        )}
        <div role="group" aria-label="Text size" className="flex items-center gap-1">
          <button onClick={() => update({ size: settings.size - 1 })} disabled={settings.size === 0} aria-label="Smaller text" className={theme.button}>
            A−
          </button>
          <button onClick={() => update({ size: settings.size + 1 })} disabled={settings.size === sizes.length - 1} aria-label="Larger text" className={theme.button}>
            A+
          </button>
        </div>
        <div role="group" aria-label="Theme" className="flex gap-1">
          {(Object.keys(THEMES) as (keyof typeof THEMES)[]).map((name) => (
            <button
              key={name}
              onClick={() => update({ theme: name })}
              aria-pressed={settings.theme === name}
              className={`${theme.button} capitalize ${settings.theme === name ? "font-bold underline" : ""}`}
            >
              {name}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        {error && (
          <div role="alert" className="space-y-3">
            <p>{error}</p>
            <button onClick={reload} className={theme.button}>
              Try again
            </button>
          </div>
        )}
        {!data && !error && <p role="status">Loading…</p>}

        {link && (
          <>
            <h1 className="break-words">{link.title}</h1>
            <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm opacity-70">
              <span>{article?.siteName || new URL(link.url).hostname.replace(/^www\./, "")}</span>
              {article?.author && <span>{article.author}</span>}
              {ready && <span>{article!.readingTimeMinutes} min read</span>}
              {link.status !== "unread" && <span className="capitalize">✓ {link.status}</span>}
            </p>
            <p className="mt-3 flex gap-4 text-sm">
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="underline">
                Open original ↗
              </a>
              {article && article.status !== "pending" && (
                <button onClick={extractAgain} className="underline">
                  Extract again
                </button>
              )}
            </p>

            {article?.status === "pending" && (
              <p role="status" className="mt-8">
                {stalled ? "This is taking longer than usual. " : ready ? "Refreshing…" : "Preparing the reader view…"}
                {stalled && (
                  <button onClick={reload} className="underline">
                    Check again
                  </button>
                )}
              </p>
            )}
            {article?.status === "failed" && (
              <div role="status" className="mt-8 rounded-lg border border-current/20 p-4">
                <p className="font-semibold">{ready ? "Couldn’t refresh this article." : "Couldn’t make a reader view of this page."}</p>
                <p className="mt-1 text-sm opacity-80">
                  {ready
                    ? "You are reading the copy saved earlier."
                    : "The site may block automated requests, need a login, or not be an article. Use Open original instead."}
                </p>
              </div>
            )}

            {/* Sanitized on the server with an allowlist before it was stored. */}
            <div
              ref={content}
              className="reader mt-8"
              style={{ fontSize: sizes[settings.size] }}
              dangerouslySetInnerHTML={{ __html: article?.contentHtml ?? "" }}
            />
          </>
        )}
      </main>
    </div>
  );
}
