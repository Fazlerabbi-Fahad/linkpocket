"use client";

import { useEffect, useState } from "react";
import { qrBlob, qrDataUrl, qrFileName } from "@/lib/qr";
import { Modal, primary, secondary } from "./ui";

/** The QR code for a saved link, made in the browser from its address. */
export function QrDialog({ link, onClose }: { link: { url: string; title: string }; onClose: () => void }) {
  const [src, setSrc] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let stale = false;
    qrDataUrl(link.url)
      .then((url) => !stale && setSrc(url))
      .catch(() => !stale && setError("This address is too long to fit in a QR code."));
    return () => {
      stale = true;
    };
  }, [link.url]);

  function download() {
    const a = document.createElement("a");
    a.href = src;
    a.download = qrFileName(link.url);
    a.click();
    setStatus("Downloaded.");
  }

  async function copy() {
    if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") {
      return setStatus("This browser cannot copy images. Use Download PNG.");
    }
    try {
      // Given as a promise so that Safari still counts it as part of the click.
      await navigator.clipboard.write([new ClipboardItem({ "image/png": qrBlob(link.url) })]);
      setStatus("Image copied.");
    } catch {
      setStatus("Could not copy the image. Use Download PNG.");
    }
  }

  return (
    <Modal title="QR code" onClose={onClose}>
      <p className="mb-3 line-clamp-2 break-words text-sm text-muted-foreground">{link.title}</p>
      {/* Always white with its quiet zone, in dark mode too: a dark page would make it unreadable to a phone. */}
      <div className="mx-auto flex size-60 items-center justify-center rounded-lg bg-white p-2 shadow-sm">
        {src ? <img src={src} alt={`QR code for ${link.url}`} width={224} height={224} className="size-full" /> : <span role="status" className="text-sm text-slate-700">{error || "Making QR code…"}</span>}
      </div>
      <p className="mt-3 break-all text-center text-sm text-muted-foreground">{link.url}</p>
      <p role="status" className="mt-2 min-h-6 text-center text-sm text-muted-foreground">
        {status}
      </p>
      <div className="mt-2 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onClose} className={secondary}>
          Close
        </button>
        <button type="button" onClick={copy} disabled={!src} className={secondary}>
          Copy image
        </button>
        <button type="button" onClick={download} disabled={!src} className={primary}>
          Download PNG
        </button>
      </div>
    </Modal>
  );
}
