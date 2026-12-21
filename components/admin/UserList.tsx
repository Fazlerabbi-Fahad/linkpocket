"use client";

import { useCallback, useEffect, useState } from "react";
import { api, toApiError } from "@/lib/api";
import type { AdminUser, AdminUserPage } from "@/lib/types";
import { Form, Modal, control, secondary } from "../library/ui";
import { Alert, Pager, tableWrap, td, th } from "./Pager";
import { ROLE_LABEL, countryName, flag, formatDateTime } from "./format";

type SortKey = "name" | "email" | "role" | "plan" | "country" | "lastLoginAt" | "createdAt";
const COLUMNS: { label: string; sort?: SortKey }[] = [
  { label: "Name", sort: "name" },
  { label: "Email", sort: "email" },
  { label: "Role", sort: "role" },
  { label: "Plan", sort: "plan" },
  { label: "Country", sort: "country" },
  { label: "Links" },
  { label: "Last login", sort: "lastLoginAt" },
  { label: "Joined", sort: "createdAt" },
  { label: "Status" },
  { label: "Actions" },
];

const filterSelect = "rounded-md border border-input bg-card px-2 py-2 text-base";

function statusOf(u: AdminUser) {
  if (u.suspended) return { label: "Suspended", className: "text-danger" };
  if (!u.emailVerified) return { label: "Unverified", className: "text-warning" };
  return { label: "Active", className: "text-success" };
}

export function UserList() {
  const [filters, setFilters] = useState({ q: "", plan: "", role: "", status: "", country: "" });
  const [typed, setTyped] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "createdAt", dir: "desc" });
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminUserPage | null>(null);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState<AdminUser | null>(null);

  // Searching waits for a pause in typing.
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((f) => (f.q === typed.trim() ? f : { ...f, q: typed.trim() }));
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [typed]);

  const load = useCallback(() => {
    const query = new URLSearchParams({ page: String(page), limit: "25", sort: sort.key, dir: sort.dir });
    for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value);
    return api<AdminUserPage>("GET", `/admin/users?${query}`)
      .then((next) => {
        setData(next);
        setError("");
      })
      .catch((err) => setError(toApiError(err).message));
  }, [page, sort, filters]);

  useEffect(() => {
    // A request that finished after the filters changed again is dropped by "load" being replaced.
    void load();
  }, [load]);

  const setFilter = (name: keyof typeof filters) => (event: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters({ ...filters, [name]: event.target.value });
    setPage(1);
  };

  function sortBy(key: SortKey) {
    setSort((s) => ({ key, dir: s.key === key && s.dir === "asc" ? "desc" : "asc" }));
    setPage(1);
  }

  async function toggleSuspend(user: AdminUser) {
    await api("POST", `/admin/users/${user.id}/${user.suspended ? "unsuspend" : "suspend"}`);
    setConfirm(null);
    await load();
  }

  return (
    <>
      <h1>
        Users {data && <span className="text-sm font-normal text-muted-foreground">{data.total.toLocaleString()} found</span>}
      </h1>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="flex flex-wrap items-end gap-3 text-sm">
        <label className="grow font-medium">
          Search
          <input
            type="search"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="Email or name"
            maxLength={100}
            className={control}
          />
        </label>
        <label className="font-medium">
          Plan
          <select value={filters.plan} onChange={setFilter("plan")} className={`${filterSelect} mt-1 block`}>
            <option value="">All</option>
            <option value="free">Free</option>
            <option value="pro">Pro</option>
            <option value="team">Team</option>
          </select>
        </label>
        <label className="font-medium">
          Role
          <select value={filters.role} onChange={setFilter("role")} className={`${filterSelect} mt-1 block`}>
            <option value="">All</option>
            {Object.entries(ROLE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="font-medium">
          Status
          <select value={filters.status} onChange={setFilter("status")} className={`${filterSelect} mt-1 block`}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="unverified">Unverified</option>
            <option value="suspended">Suspended</option>
          </select>
        </label>
        <label className="font-medium">
          Country
          <select value={filters.country} onChange={setFilter("country")} className={`${filterSelect} mt-1 block`}>
            <option value="">All</option>
            {(data?.countries ?? []).map((code) => (
              <option key={code} value={code}>{countryName(code)}</option>
            ))}
          </select>
        </label>
      </form>

      {error && <Alert>{error}</Alert>}
      {!data && !error && <p role="status">Loading…</p>}
      {data && (
        <div className={tableWrap}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                {COLUMNS.map((c) => (
                  <th
                    key={c.label}
                    scope="col"
                    aria-sort={c.sort && sort.key === c.sort ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                    className={th}
                  >
                    {c.sort ? (
                      <button onClick={() => sortBy(c.sort!)} className="font-medium hover:text-foreground">
                        {c.label}
                        <span aria-hidden="true">{sort.key === c.sort ? (sort.dir === "asc" ? " ▲" : " ▼") : ""}</span>
                      </button>
                    ) : (
                      c.label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.items.length === 0 && (
                <tr><td colSpan={COLUMNS.length} className={`${td} text-muted-foreground`}>No users match.</td></tr>
              )}
              {data.items.map((u) => {
                const status = statusOf(u);
                return (
                  <tr key={u.id}>
                    <td className={td}>{u.name}</td>
                    <td className={td}>{u.email}</td>
                    <td className={td}>{ROLE_LABEL[u.role]}</td>
                    <td className={`${td} capitalize`}>{u.role === "user" ? u.plan : "Staff"}</td>
                    <td className={`${td} whitespace-nowrap`}>
                      {u.country ? (
                        <>
                          <span aria-hidden="true">{flag(u.country)}</span> {u.country}
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className={td}>{u.linkCount.toLocaleString()}</td>
                    <td className={`${td} whitespace-nowrap`}>{formatDateTime(u.lastLoginAt)}</td>
                    <td className={`${td} whitespace-nowrap`}>{new Date(u.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}</td>
                    <td className={`${td} font-medium ${status.className}`}>{status.label}</td>
                    <td className={td}>
                      {u.canSuspend ? (
                        <button onClick={() => setConfirm(u)} className={`${secondary} px-2 py-1 text-sm`}>
                          {u.suspended ? "Unsuspend" : "Suspend"}
                        </button>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pager page={page} totalPages={data.totalPages} onPage={setPage} />}

      {confirm && (
        <Modal title={confirm.suspended ? "Unsuspend user" : "Suspend user"} onClose={() => setConfirm(null)}>
          <Form
            submitLabel={confirm.suspended ? "Unsuspend" : "Suspend"}
            pendingLabel="Saving…"
            onSubmit={() => toggleSuspend(confirm)}
            onCancel={() => setConfirm(null)}
          >
            {() => (
              <p className="font-normal text-muted-foreground">
                {confirm.suspended
                  ? `${confirm.email} will be able to log in again.`
                  : `${confirm.email} will be logged out and cannot log in until unsuspended. Their links are kept. This is recorded in the audit log.`}
              </p>
            )}
          </Form>
        </Modal>
      )}
    </>
  );
}
