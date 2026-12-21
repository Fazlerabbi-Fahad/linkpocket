"use client";

import { useEffect, useState } from "react";
import { api, toApiError } from "@/lib/api";
import type { AdminStats, LoginRow, Paged } from "@/lib/types";
import { Alert, Pager, tableWrap, td, th } from "./Pager";
import { DailyChart, PlanChart } from "./Charts";
import { countryName, flag, formatDateTime, money } from "./format";

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

const n = (value: number) => value.toLocaleString();

export function AdminDashboard({ canSeeLogins }: { canSeeLogins: boolean }) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<AdminStats>("GET", "/admin/stats")
      .then(setStats)
      .catch((err) => setError(toApiError(err).message));
  }, []);

  return (
    <>
      <h1>Admin</h1>
      {error && <Alert>{error}</Alert>}
      {!stats && !error && <p role="status">Loading…</p>}
      {stats && (
        <>
          <section aria-label="Totals" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Total users" value={n(stats.totals.users)} />
            <Stat label="Verified users" value={n(stats.totals.verified)} />
            <Stat label="Total links" value={n(stats.totals.links)} />
            <Stat label="Total countries" value={n(stats.totals.countries)} />
            <Stat label="Logins today" value={n(stats.logins.today)} />
            <Stat label="Logins, 7 days" value={n(stats.logins.last7Days)} />
            <Stat label="Logins, 30 days" value={n(stats.logins.last30Days)} />
            <Stat label="Paid users" value={n(stats.totals.paidUsers)} hint="Active subscriptions" />
            {stats.revenue && (
              <>
                <Stat label="Revenue, all time" value={money(stats.revenue.total, stats.revenue.currency)} />
                <Stat label="Revenue, this month" value={money(stats.revenue.thisMonth, stats.revenue.currency)} />
              </>
            )}
          </section>
          <p className="text-sm text-muted-foreground">Days are UTC. Updated {formatDateTime(stats.generatedAt)}; refreshed at most once a minute.</p>

          <section aria-label="Charts" className="grid gap-4 lg:grid-cols-2">
            <DailyChart title="New signups per day" data={stats.series.signups} color="var(--link)" noun="signups" />
            <DailyChart title="Logins per day" data={stats.series.logins} color="var(--success)" noun="logins" />
            <DailyChart title="Links saved per day" data={stats.series.links} color="var(--warning-bar)" noun="links" />
            <PlanChart plans={stats.plans} />
          </section>

          <section>
            <h2>Users by country</h2>
            {stats.countries.length === 0 ? (
              <p className="mt-2 text-muted-foreground">No countries yet. A country is saved when someone logs in from an address that can be placed.</p>
            ) : (
              <div className={`${tableWrap} mt-3 max-w-xl`}>
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-muted-foreground">
                    <tr>
                      <th scope="col" className={th}>Country</th>
                      <th scope="col" className={`${th} text-right`}>Users</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {stats.countries.map((c) => (
                      <tr key={c.country}>
                        <td className={td}>
                          <span aria-hidden="true">{flag(c.country)}</span> {countryName(c.country)} <span className="text-muted-foreground">({c.country})</span>
                        </td>
                        <td className={`${td} text-right`}>{n(c.count)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
      {canSeeLogins && <RecentLogins />}
    </>
  );
}

function RecentLogins() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<LoginRow> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let stale = false;
    api<Paged<LoginRow>>("GET", `/admin/logins?page=${page}&limit=10`)
      .then((next) => !stale && setData(next))
      .catch((err) => !stale && setError(toApiError(err).message));
    return () => {
      stale = true;
    };
  }, [page]);

  return (
    <section>
      <h2>Recent logins</h2>
      {error && <Alert>{error}</Alert>}
      {data && (
        <>
          <div className={`${tableWrap} mt-3`}>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  {["When", "User", "Result", "Country", "IP (shortened)", "Browser"].map((h) => (
                    <th key={h} scope="col" className={th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.items.length === 0 && (
                  <tr><td colSpan={6} className={`${td} text-muted-foreground`}>No logins recorded yet.</td></tr>
                )}
                {data.items.map((e) => (
                  <tr key={e.id}>
                    <td className={`${td} whitespace-nowrap`}>{formatDateTime(e.createdAt)}</td>
                    <td className={td}>{e.email ?? "—"}</td>
                    <td className={td}>
                      {e.success ? "Success" : <span className="text-danger">Failed{e.reason ? ` (${e.reason})` : ""}</span>}
                    </td>
                    <td className={td}>{e.country ? `${flag(e.country)} ${e.country}` : "—"}</td>
                    <td className={td}>{e.ip ?? "—"}</td>
                    <td className={`${td} max-w-xs truncate`} title={e.userAgent ?? undefined}>{e.userAgent ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3"><Pager page={page} totalPages={data.totalPages} onPage={setPage} /></div>
        </>
      )}
    </section>
  );
}
