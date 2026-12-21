import NextLink from "next/link";
import { redirect } from "next/navigation";
import { ImportExport } from "@/components/settings/ImportExport";
import { getUser } from "@/lib/session";

export default async function ImportExportPage() {
  if (!(await getUser())) redirect(`/login?next=${encodeURIComponent("/settings/import-export")}`);

  return (
    <div className="mx-auto max-w-3xl p-4">
      <header className="flex items-center justify-between gap-3 border-b border-border pb-4">
        <span className="font-semibold text-link">LinkPocket</span>
        <NextLink href="/dashboard" className="text-sm underline-offset-2 hover:underline">
          ← Library
        </NextLink>
      </header>
      <ImportExport />
    </div>
  );
}
