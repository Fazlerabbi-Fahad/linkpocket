import { redirect } from "next/navigation";
import { History } from "@/components/ai/History";
import { PageShell } from "@/components/PageShell";
import { getUser } from "@/lib/session";

export default async function HistoryPage() {
  if (!(await getUser())) redirect(`/login?next=${encodeURIComponent("/ai/history")}`);
  return (
    <PageShell>
      <History />
    </PageShell>
  );
}
