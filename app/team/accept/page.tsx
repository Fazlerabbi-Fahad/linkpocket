import NextLink from "next/link";
import { primary, secondary } from "@/components/library/styles";
import { PageShell } from "@/components/PageShell";
import { AcceptInvite } from "@/components/settings/AcceptInvite";
import { getUser } from "@/lib/session";

export default async function AcceptInvitePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const user = await getUser();
  const next = encodeURIComponent(`/team/accept?token=${token ?? ""}`);

  return (
    <PageShell>
      <h1>Team invitation</h1>
      {!token ? (
        <p>This invitation link is incomplete.</p>
      ) : user ? (
        <AcceptInvite token={token} email={user.email} />
      ) : (
        <>
          <p className="text-muted-foreground">Sign in with the email address that was invited.</p>
          <div className="flex gap-2">
            <NextLink href={`/login?next=${next}`} className={primary}>
              Log in
            </NextLink>
            <NextLink href={`/register?next=${next}`} className={secondary}>
              Create an account
            </NextLink>
          </div>
        </>
      )}
    </PageShell>
  );
}
