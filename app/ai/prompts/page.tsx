import { redirect } from "next/navigation";
import { PromptLibrary } from "@/components/ai/PromptLibrary";
import { PageShell } from "@/components/PageShell";
import { getUser } from "@/lib/session";

export default async function PromptsPage() {
  if (!(await getUser())) redirect(`/login?next=${encodeURIComponent("/ai/prompts")}`);
  return (
    <PageShell>
      <PromptLibrary />
    </PageShell>
  );
}
