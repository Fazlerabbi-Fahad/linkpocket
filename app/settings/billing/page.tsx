import { redirect } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { BillingSettings } from "@/components/billing/BillingSettings";
import { getUser } from "@/lib/session";

export default async function BillingPage() {
  if (!(await getUser())) redirect(`/login?next=${encodeURIComponent("/settings/billing")}`);
  return (
    <PageShell>
      <BillingSettings />
    </PageShell>
  );
}
