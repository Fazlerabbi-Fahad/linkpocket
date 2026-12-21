"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, toApiError } from "@/lib/api";
import { primary } from "../library/ui";

export function AcceptInvite({ token, email }: { token: string; email: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Joining is a button press, so that merely opening a link changes nothing.
  async function accept() {
    setBusy(true);
    setError("");
    try {
      await api("POST", "/team/accept", { token });
      router.replace("/settings/team");
    } catch (err) {
      setError(toApiError(err).message);
      setBusy(false);
    }
  }

  return (
    <>
      <p className="text-sm text-muted-foreground">You are signed in as {email}.</p>
      {error && (
        <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
          {error}
        </p>
      )}
      <button onClick={accept} disabled={busy} className={primary}>
        Join the team
      </button>
    </>
  );
}
