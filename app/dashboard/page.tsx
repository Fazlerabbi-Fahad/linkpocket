import NextLink from "next/link";
import { redirect } from "next/navigation";
import { Library } from "@/components/library/Library";
import { SearchBar } from "@/components/library/SearchBar";
import { LogoutButton } from "@/components/LogoutButton";
import { ResendVerification } from "@/components/ResendVerification";
import { ThemeSync } from "@/components/theme/ThemeSync";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { getUser } from "@/lib/session";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getUser();
  if (!user) {
    // Keep a bookmarked search, so signing in leads back to it.
    const query = new URLSearchParams(
      Object.entries(await searchParams).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
    );
    redirect(query.size ? `/login?next=${encodeURIComponent(`/dashboard?${query}`)}` : "/login");
  }

  return (
    <div className="mx-auto max-w-7xl p-4">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <span className="font-semibold text-link">LinkPocket</span>
        <SearchBar />
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <NextLink href="/settings/import-export" className="underline-offset-2 hover:underline">
            Import / Export
          </NextLink>
          <NextLink href="/settings/extensions" className="underline-offset-2 hover:underline">
            Extension
          </NextLink>
          <NextLink href="/settings/billing" className="underline-offset-2 hover:underline">
            Billing
          </NextLink>
          {user.role !== "user" && (
            <NextLink href="/admin" className="underline-offset-2 hover:underline">
              Admin
            </NextLink>
          )}
          <NextLink href="/settings/appearance" className="underline-offset-2 hover:underline">
            Appearance
          </NextLink>
          <span className="text-muted-foreground">{user.email}</span>
          <ThemeToggle />
          <LogoutButton />
        </div>
      </header>

      <ThemeSync theme={user.preferences?.theme ?? null} />
      {!user.emailVerified && <ResendVerification />}

      <Library />
    </div>
  );
}
