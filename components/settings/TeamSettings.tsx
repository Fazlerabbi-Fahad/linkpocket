"use client";

import NextLink from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, toApiError } from "@/lib/api";
import type { Team } from "@/lib/types";
import { control, primary, secondary } from "../library/ui";

export function TeamSettings({ userId }: { userId: string }) {
  const [team, setTeam] = useState<Team | null>();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      api<{ team: Team | null }>("GET", "/team")
        .then((data) => setTeam(data.team))
        .catch((err) => setError(toApiError(err).message)),
    [],
  );
  useEffect(() => {
    load();
  }, [load]);

  async function act(change: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await change();
      await load();
    } catch (err) {
      setError(toApiError(err).message);
    } finally {
      setBusy(false);
    }
  }

  function invite(event: FormEvent) {
    event.preventDefault();
    act(async () => {
      await api("POST", "/team/invites", { email });
      setNotice(`Invitation sent to ${email}.`);
      setEmail("");
    });
  }

  const row = "flex flex-wrap items-center justify-between gap-2 py-2 text-sm";

  return (
    <>
      <h1>Team</h1>
      {error && (
        <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-md bg-success-soft p-3 text-sm text-success">
          {notice}
        </p>
      )}
      {team === undefined && !error && <p role="status">Loading…</p>}
      {team === null && (
        <p className="text-sm text-muted-foreground">
          You aren’t in a team.{" "}
          <NextLink href="/pricing" className="font-medium text-link underline">
            The Team plan
          </NextLink>{" "}
          lets you invite others.
        </p>
      )}

      {team && (
        <section className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <h2 className="text-xl">{team.name}</h2>
          <p className="text-sm text-muted-foreground">
            {team.usedSeats} of {team.seats} seats used. Everyone keeps their own private library.
          </p>
          <ul className="mt-3 divide-y divide-border">
            <li className={row}>
              <span>
                {team.owner.name} · {team.owner.email}
              </span>
              <span className="text-muted-foreground">Owner</span>
            </li>
            {team.members.map((m) => (
              <li key={m.id} className={row}>
                <span>
                  {m.name} · {m.email}
                </span>
                {(team.isOwner || m.id === userId) && (
                  <button disabled={busy} onClick={() => act(() => api("DELETE", `/team/members/${m.id}`))} className={secondary}>
                    {m.id === userId ? "Leave team" : "Remove"}
                  </button>
                )}
              </li>
            ))}
            {team.invites.map((i) => (
              <li key={i.id} className={row}>
                <span>{i.email}</span>
                <button disabled={busy} onClick={() => act(() => api("DELETE", `/team/invites/${i.id}`))} className={secondary}>
                  Cancel invitation
                </button>
              </li>
            ))}
          </ul>
          {team.isOwner && (
            <form onSubmit={invite} className="mt-4 flex flex-wrap items-end gap-2">
              <label className="min-w-56 flex-1 text-sm font-medium">
                Invite by email
                <input type="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} className={control} />
              </label>
              <button disabled={busy} className={primary}>
                Send invitation
              </button>
            </form>
          )}
        </section>
      )}
    </>
  );
}
