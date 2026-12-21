import { redirect } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { ExtensionList } from "@/components/settings/ExtensionList";
import { getUser } from "@/lib/session";

export default async function ExtensionsPage() {
  if (!(await getUser())) redirect(`/login?next=${encodeURIComponent("/settings/extensions")}`);
  return (
    <PageShell>
      <ExtensionList />
    </PageShell>
  );
}
