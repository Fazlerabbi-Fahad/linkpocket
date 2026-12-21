import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/register");

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
