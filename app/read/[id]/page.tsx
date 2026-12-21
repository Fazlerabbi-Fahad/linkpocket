import { notFound, redirect } from "next/navigation";
import { Reader } from "@/components/reader/Reader";
import { getUser } from "@/lib/session";

export default async function ReadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  if (!(await getUser())) redirect(`/login?next=${encodeURIComponent(`/read/${id}`)}`);
  return <Reader id={id} />;
}
