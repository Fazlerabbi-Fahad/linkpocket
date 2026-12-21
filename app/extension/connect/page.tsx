import { redirect } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { ResendVerification } from "@/components/ResendVerification";
import { ConnectExtension } from "@/components/settings/ConnectExtension";
import { getUser } from "@/lib/session";

export default async function ConnectExtensionPage() {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent("/extension/connect")}`);
  return (
    <PageShell>
      <h1>Connect the browser extension</h1>
      <p className="text-sm text-muted-foreground">Signed in as {user.email}.</p>
      {user.emailVerified ? <ConnectExtension /> : <ResendVerification />}
    </PageShell>
  );
}
