"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiPost } from "@/lib/api";
import { Card } from "./Card";

type State = { status: "verifying" | "verified" } | { status: "failed"; message: string };

export function VerifyEmail({ token }: { token?: string }) {
  const [state, setState] = useState<State>(
    token ? { status: "verifying" } : { status: "failed", message: "This link is missing its token." },
  );

  useEffect(() => {
    if (!token) return;
    apiPost("/auth/verify-email", { token })
      .then(() => setState({ status: "verified" }))
      .catch((err: Error) => setState({ status: "failed", message: err.message }));
  }, [token]);

  return (
    <Card title="Email verification">
      <p role="status" className="text-foreground">
        {state.status === "verifying" && "Verifying your email…"}
        {state.status === "verified" && "Your email is verified."}
        {state.status === "failed" && state.message}
      </p>
      {state.status !== "verifying" && (
        <Link href="/dashboard" className="mt-4 inline-block font-medium text-link hover:underline">
          Go to dashboard
        </Link>
      )}
    </Card>
  );
}
