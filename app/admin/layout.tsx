import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { PageShell } from "@/components/PageShell";
import { getUser } from "@/lib/session";

/** Every admin page needs a staff role. The API checks the role again on every request. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent("/admin")}`);
  if (user.role === "user") notFound();
  return (
    <PageShell wide>
      <AdminNav canSeeAdminPages={user.role === "admin" || user.role === "superadmin"} />
      {children}
    </PageShell>
  );
}
