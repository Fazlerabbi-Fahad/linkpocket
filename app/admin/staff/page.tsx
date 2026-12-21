import { notFound } from "next/navigation";
import { StaffManager } from "@/components/admin/StaffManager";
import { getUser } from "@/lib/session";

export default async function AdminStaffPage() {
  const user = (await getUser())!;
  if (user.role !== "admin" && user.role !== "superadmin") notFound();
  return <StaffManager />;
}
