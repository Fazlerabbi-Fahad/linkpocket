import { SetPassword } from "@/components/SetPassword";

export default async function SetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  return <SetPassword token={typeof token === "string" ? token : undefined} />;
}
