"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiPost } from "@/lib/api";

export function LogoutButton() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  async function logout() {
    setFailed(false);
    try {
      await apiPost("/auth/logout");
      router.replace("/login");
      router.refresh();
    } catch {
      setFailed(true);
    }
  }

  return (
    <button onClick={logout} className="rounded-md border border-input bg-card px-3 py-1.5 hover:bg-muted">
      {failed ? "Logout failed, retry" : "Log out"}
    </button>
  );
}
