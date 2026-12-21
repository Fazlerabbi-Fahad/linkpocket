"use client";

import { useState } from "react";
import { apiPost } from "@/lib/api";

export function ResendVerification() {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function resend() {
    setPending(true);
    try {
      await apiPost("/auth/resend-verification");
      setMessage("A new link has been sent.");
    } catch (err) {
      setMessage((err as Error).message);
    }
    setPending(false);
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-md bg-warning-soft p-3 text-sm text-warning">
      <span>Please verify your email address.</span>
      <button onClick={resend} disabled={pending} className="font-medium underline disabled:opacity-60">
        Resend link
      </button>
      <span role="status">{message}</span>
    </div>
  );
}
