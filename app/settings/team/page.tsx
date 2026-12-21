import { redirect } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { TeamSettings } from "@/components/settings/TeamSettings";
import { getUser } from "@/lib/session";

export default async function TeamPage() {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent("/settings/team")}`);
  return (
    <PageShell>
      <TeamSettings userId={user.id} />
    </PageShell>
  );
}
