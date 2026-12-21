"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PLAN_LIMIT_EVENT } from "@/lib/api";
import { Modal, primary, secondary } from "../library/ui";

/** Offers an upgrade whenever an action is refused by a plan limit. */
export function UpgradePrompt() {
  const [message, setMessage] = useState("");
  const pathname = usePathname();

  useEffect(() => {
    const show = (event: Event) => setMessage((event as CustomEvent<string>).detail);
    window.addEventListener(PLAN_LIMIT_EVENT, show);
    return () => window.removeEventListener(PLAN_LIMIT_EVENT, show);
  }, []);

  useEffect(() => setMessage(""), [pathname]);

  if (!message) return null;
  return (
    <Modal title="Upgrade to continue" onClose={() => setMessage("")}>
      <p className="text-sm text-muted-foreground">{message}</p>
      <div className="mt-4 flex justify-end gap-2">
        <button onClick={() => setMessage("")} className={secondary}>
          Not now
        </button>
        <NextLink href="/pricing" className={primary}>
          See plans
        </NextLink>
      </div>
    </Modal>
  );
}
