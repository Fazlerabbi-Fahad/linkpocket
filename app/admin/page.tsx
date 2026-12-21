import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getUser } from "@/lib/session";

export default async function AdminPage() {
  const user = (await getUser())!;
  return <AdminDashboard canSeeLogins={user.role === "admin" || user.role === "superadmin"} />;
}
