import { redirect } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { AppearanceSettings } from "@/components/settings/AppearanceSettings";
import { getUser } from "@/lib/session";

export default async function AppearancePage() {
  if (!(await getUser())) redirect("/login?next=%2Fsettings%2Fappearance");
  return (
    <PageShell>
      <AppearanceSettings />
    </PageShell>
  );
}
