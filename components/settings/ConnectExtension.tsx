"use client";

import { useState } from "react";
import { api, toApiError } from "@/lib/api";
import { primary, secondary } from "../library/ui";

// Only extensions named here are ever sent a token. An ID in the page address is never trusted.
const EXTENSION_IDS = (process.env.NEXT_PUBLIC_EXTENSION_IDS ?? "").split(",").map((id) => id.trim()).filter(Boolean);

type Runtime = { sendMessage: (id: string, message: object, reply: (response?: { ok?: boolean }) => void) => void; lastError?: unknown };

/** Resolves true only if one of the extensions confirms it stored the token. */
async function handOver(token: string): Promise<boolean> {
  // Exists only when an installed extension lists this site in externally_connectable.
  const runtime = (window as unknown as { chrome?: { runtime?: Runtime } }).chrome?.runtime;
  if (!runtime?.sendMessage) return false;
  for (const id of EXTENSION_IDS) {
    const stored = await new Promise<boolean>((resolve) => {
      setTimeout(() => resolve(false), 3000);
      try {
        runtime.sendMessage(id, { type: "linkpocket:token", token }, (response) => {
          // Reading lastError stops Chrome logging it when this ID is not installed.
          resolve(!runtime.lastError && response?.ok === true);
        });
      } catch {
        resolve(false);
      }
    });
    if (stored) return true;
  }
  return false;
}

function deviceName() {
  const ua = navigator.userAgent;
  const browser = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : "Browser";
  const os = /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /CrOS/.test(ua) ? "ChromeOS" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} on ${os}` : browser;
}

export function ConnectExtension() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);
  const [token, setToken] = useState("");
  const [copied, setCopied] = useState(false);

  // A button press, so that merely opening a link never creates a token.
  async function connect() {
    setBusy(true);
    setError("");
    try {
      const created = await api<{ token: string }>("POST", "/extension/token", { name: deviceName() });
      if (await handOver(created.token)) setConnected(true);
      else setToken(created.token);
    } catch (err) {
      setError(toApiError(err).message);
    }
    setBusy(false);
  }

  if (connected) {
    return (
      <p role="status" className="rounded-md bg-success-soft p-3 text-sm text-success">
        Connected. You can close this tab and save with the extension.
      </p>
    );
  }

  if (token) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          The extension didn’t answer. Copy this token and paste it into the extension’s popup. It is shown only once.
        </p>
        <input readOnly aria-label="Extension token" value={token} onFocus={(e) => e.target.select()} className="w-full rounded-md border border-input bg-card px-3 py-2 font-mono text-sm" />
        <button onClick={() => navigator.clipboard.writeText(token).then(() => setCopied(true))} className={secondary}>
          {copied ? "Copied" : "Copy token"}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        The extension will be able to save links to your account and to see your name, plan, tags and collection names.
        You can revoke it at any time.
      </p>
      {error && (
        <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
          {error}
        </p>
      )}
      <button onClick={connect} disabled={busy} className={primary}>
        {busy ? "Connecting…" : "Connect extension"}
      </button>
    </div>
  );
}
