"use client";

import { useEffect, useState } from "react";
import { api, toApiError } from "@/lib/api";
import type { AuditEntry, Paged } from "@/lib/types";
import { Alert, Pager, tableWrap, td, th } from "./Pager";
import { ROLE_LABEL, formatDateTime } from "./format";

const role = (value: unknown) => ROLE_LABEL[value as keyof typeof ROLE_LABEL] ?? String(value);

function describe(e: AuditEntry) {
  const d = e.details;
  switch (e.action) {
    case "role.change":
      return `Changed role of ${e.target}: ${role(d.from)} → ${role(d.to)}${d.via ? " (from SUPER_ADMIN_EMAILS)" : ""}`;
    case "staff.create":
      return `Created ${role(d.role).toLowerCase()} account ${e.target}`;
    case "user.suspend":
      return `Suspended ${e.target}`;
    case "user.unsuspend":
      return `Unsuspended ${e.target}`;
  }
}

export function AuditLog() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<AuditEntry> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let stale = false;
    api<Paged<AuditEntry>>("GET", `/admin/audit?page=${page}&limit=25`)
      .then((next) => !stale && setData(next))
      .catch((err) => !stale && setError(toApiError(err).message));
    return () => {
      stale = true;
    };
  }, [page]);

  return (
    <>
      <h1>Audit log</h1>
      <p className="text-muted-foreground">Every role change and suspension, newest first.</p>
      {error && <Alert>{error}</Alert>}
      {!data && !error && <p role="status">Loading…</p>}
      {data && (
        <>
          <div className={tableWrap}>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  {["When", "Who", "What", "IP"].map((h) => (
                    <th key={h} scope="col" className={th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.items.length === 0 && (
                  <tr><td colSpan={4} className={`${td} text-muted-foreground`}>Nothing logged yet.</td></tr>
                )}
                {data.items.map((e) => (
                  <tr key={e.id}>
                    <td className={`${td} whitespace-nowrap`}>{formatDateTime(e.createdAt)}</td>
                    <td className={td}>{e.actor}</td>
                    <td className={td}>{describe(e)}</td>
                    <td className={td}>{e.ip ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pager page={page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </>
  );
}
