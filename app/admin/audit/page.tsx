import { notFound } from "next/navigation";
import { AuditLog } from "@/components/admin/AuditLog";
import { getUser } from "@/lib/session";

export default async function AdminAuditPage() {
  const user = (await getUser())!;
  if (user.role !== "admin" && user.role !== "superadmin") notFound();
  return <AuditLog />;
}
