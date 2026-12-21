"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

const DEBOUNCE_MS = 1000;
/** An article that fits on the screen cannot be scrolled; being open this long counts as read. */
const SHORT_ARTICLE_MS = 5000;

/**
 * Progress is how far down the article the bottom of the screen has reached, as a percentage.
 * It is restored on return, shown as a bar, and saved shortly after scrolling stops.
 */
export function useReadingProgress(
  linkId: string,
  article: RefObject<HTMLElement | null>,
  ready: boolean,
  savedProgress: number,
  onSaved: (status: string) => void,
) {
  const [progress, setProgress] = useState(savedProgress);
  const initial = useRef(savedProgress);
  const callback = useRef(onSaved);

  useEffect(() => {
    initial.current = savedProgress;
    callback.current = onSaved;
  });

  useEffect(() => {
    const element = article.current;
    if (!ready || !element) return;

    let pending: number | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Where this code last scrolled to, so that restoring is not mistaken for reading.
    let restoredY = -1;
    let userMoved = false;

    const top = () => element.getBoundingClientRect().top + window.scrollY;
    const measure = () => {
      const seen = window.scrollY + window.innerHeight - top();
      return Math.min(100, Math.max(0, Math.round((seen / element.offsetHeight) * 100)));
    };

    const flush = () => {
      clearTimeout(timer);
      if (pending === null) return;
      const value = pending;
      pending = null;
      // keepalive lets the request finish while the page is closing.
      fetch(`/api/links/${linkId}/progress`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress: value }),
        keepalive: true,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => data && callback.current(data.link.status))
        .catch(() => {
          // Offline: the next scroll tries again.
        });
    };

    const record = (value: number) => {
      pending = value;
      clearTimeout(timer);
      timer = setTimeout(flush, DEBOUNCE_MS);
    };

    const onScroll = () => {
      const value = measure();
      setProgress(value);
      if (Math.abs(window.scrollY - restoredY) < 2) return;
      userMoved = true;
      record(value);
    };

    const restore = () => {
      const saved = initial.current;
      // A finished article opens at the start again.
      const y = saved > 0 && saved < 95 ? top() + (saved / 100) * element.offsetHeight - window.innerHeight : 0;
      window.scrollTo(0, Math.max(0, y));
      restoredY = window.scrollY;
    };

    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    restore();

    // Images change the height as they arrive, so the position is applied again.
    const onImage = () => {
      if (!userMoved) restore();
    };
    element.addEventListener("load", onImage, true);

    const short = setTimeout(() => {
      if (document.documentElement.scrollHeight <= window.innerHeight + 2) {
        setProgress(100);
        record(100);
      }
    }, SHORT_ARTICLE_MS);

    const onHide = () => document.visibilityState === "hidden" && flush();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);

    return () => {
      clearTimeout(short);
      element.removeEventListener("load", onImage, true);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
      history.scrollRestoration = previousRestoration;
      flush();
    };
  }, [linkId, article, ready]);

  return progress;
}
