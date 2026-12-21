"use client";

import { useCallback, useEffect, useState } from "react";
import { api, toApiError } from "@/lib/api";
import type { StaffMember } from "@/lib/types";
import { Form, Modal, control, primary, secondary } from "../library/ui";
import { Alert, tableWrap, td, th } from "./Pager";
import { ROLE_LABEL, formatDateTime } from "./format";

type Action = { type: "role"; member: StaffMember } | { type: "remove"; member: StaffMember };

export function StaffManager() {
  const [data, setData] = useState<{ items: StaffMember[]; canMakeAdmins: boolean } | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [adding, setAdding] = useState(false);
  const [action, setAction] = useState<Action | null>(null);

  const load = useCallback(
    () =>
      api<{ items: StaffMember[]; canMakeAdmins: boolean }>("GET", "/admin/staff")
        .then(setData)
        .catch((err) => setError(toApiError(err).message)),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>Staff</h1>
        <button onClick={() => setAdding(true)} className={primary}>
          Add staff
        </button>
      </div>
      <p className="text-muted-foreground">
        Staff have full access to the app without a subscription.
        {data && !data.canMakeAdmins && " Only a super admin can make admins; you can add moderators."}
      </p>
      {error && <Alert>{error}</Alert>}
      {notice && <p role="status" className="rounded-md bg-success-soft p-3 text-sm text-success">{notice}</p>}
      {!data && !error && <p role="status">Loading…</p>}
      {data && (
        <div className={tableWrap}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                {["Name", "Email", "Role", "Added by", "Since", "Last login", "Actions"].map((h) => (
                  <th key={h} scope="col" className={th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.items.map((m) => (
                <tr key={m.id}>
                  <td className={td}>{m.name}</td>
                  <td className={td}>{m.email}</td>
                  <td className={`${td} font-medium`}>{ROLE_LABEL[m.role]}</td>
                  <td className={td}>{m.createdBy ? m.createdBy.email : "—"}</td>
                  <td className={`${td} whitespace-nowrap`}>{new Date(m.since).toLocaleDateString(undefined, { dateStyle: "medium" })}</td>
                  <td className={`${td} whitespace-nowrap`}>{formatDateTime(m.lastLoginAt)}</td>
                  <td className={td}>
                    <div className="flex flex-wrap gap-2">
                      {m.canChangeRole && (
                        <button onClick={() => setAction({ type: "role", member: m })} className={`${secondary} px-2 py-1 text-sm`}>
                          Change role
                        </button>
                      )}
                      {m.canRemove && (
                        <button onClick={() => setAction({ type: "remove", member: m })} className={`${secondary} px-2 py-1 text-sm`}>
                          Remove access
                        </button>
                      )}
                      {!m.canChangeRole && !m.canRemove && <span className="text-muted-foreground">
                        {m.role === "superadmin" ? "Protected" : "—"}
                      </span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {adding && data && (
        <Modal title="Add staff" onClose={() => setAdding(false)}>
          <Form
            submitLabel="Add"
            pendingLabel="Adding…"
            onCancel={() => setAdding(false)}
            onSubmit={async (values) => {
              const res = await api<{ created: boolean; emailSent: boolean }>("POST", "/admin/staff", values);
              setAdding(false);
              setNotice(
                res.created
                  ? `Account created for ${values.email}. ${res.emailSent ? "A link to set a password was emailed; it works once for 24 hours." : "The email could not be sent."}`
                  : `${values.email} already had an account; its role is now ${ROLE_LABEL[values.role as keyof typeof ROLE_LABEL]}.`,
              );
              await load();
            }}
          >
            {(fieldError) => (
              <>
                <label className="block">
                  Name
                  <input name="name" required maxLength={100} className={control} />
                  {fieldError("name")}
                </label>
                <label className="block">
                  Email
                  <input name="email" type="email" required maxLength={254} className={control} />
                  {fieldError("email")}
                </label>
                <label className="block">
                  Role
                  <select name="role" defaultValue="moderator" className={control}>
                    <option value="moderator">Moderator</option>
                    {data.canMakeAdmins && <option value="admin">Admin</option>}
                  </select>
                  {fieldError("role")}
                </label>
                <p className="font-normal text-muted-foreground">
                  If the email has no account, one is created and verified, and a one-time link to set a password is emailed. If it has one, its role is changed.
                </p>
              </>
            )}
          </Form>
        </Modal>
      )}

      {action?.type === "role" && (
        <Modal title="Change role" onClose={() => setAction(null)}>
          <Form
            submitLabel="Save"
            onCancel={() => setAction(null)}
            onSubmit={async (values) => {
              await api("PATCH", `/admin/staff/${action.member.id}`, { role: values.role });
              setAction(null);
              setNotice("");
              await load();
            }}
          >
            {() => (
              <label className="block">
                Role for {action.member.email}
                <select name="role" defaultValue={action.member.role === "admin" ? "admin" : "moderator"} className={control}>
                  <option value="moderator">Moderator</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            )}
          </Form>
        </Modal>
      )}

      {action?.type === "remove" && (
        <Modal title="Remove staff access" onClose={() => setAction(null)}>
          <Form
            submitLabel="Remove access"
            pendingLabel="Removing…"
            onCancel={() => setAction(null)}
            onSubmit={async () => {
              await api("DELETE", `/admin/staff/${action.member.id}`);
              setAction(null);
              setNotice("");
              await load();
            }}
          >
            {() => (
              <p className="font-normal text-muted-foreground">
                {action.member.email} becomes a regular user again, with the limits of their own plan. Their account and links are kept.
              </p>
            )}
          </Form>
        </Modal>
      )}
    </>
  );
}
