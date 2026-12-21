import { notFound, redirect } from "next/navigation";
import { ProjectView } from "@/components/ai/ProjectView";
import { PageShell } from "@/components/PageShell";
import { getUser } from "@/lib/session";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  if (!(await getUser())) redirect(`/login?next=${encodeURIComponent(`/ai/projects/${id}`)}`);
  return (
    <PageShell>
      <ProjectView id={id} />
    </PageShell>
  );
}
