import { redirect } from "next/navigation";
import { ProjectList } from "@/components/ai/ProjectList";
import { PageShell } from "@/components/PageShell";
import { getUser } from "@/lib/session";

export default async function ProjectsPage() {
  if (!(await getUser())) redirect(`/login?next=${encodeURIComponent("/ai/projects")}`);
  return (
    <PageShell>
      <ProjectList />
    </PageShell>
  );
}
