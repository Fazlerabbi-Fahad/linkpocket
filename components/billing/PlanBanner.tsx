"use client";

import NextLink from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Billing } from "@/lib/types";

export const formatDate = (value: string) => new Date(value).toLocaleDateString(undefined, { dateStyle: "medium" });

/** Why saving may be blocked, or why paid features are about to stop. */
export function billingWarning({ plan, usage, subscription, graceEndsAt }: Billing): string {
  if (subscription?.status === "past_due" && graceEndsAt) {
    return new Date(graceEndsAt).getTime() > Date.now()
      ? `Your last payment failed. Update your card before ${formatDate(graceEndsAt)} to keep your paid plan.`
      : "Your payment is overdue, so paid features are paused. Nothing has been deleted.";
  }
  if (plan.linkCap !== null && usage.links >= plan.linkCap) {
    return `You have ${usage.links} links and the ${plan.name} plan allows ${plan.linkCap}. All of them are kept, but you can’t save new ones.`;
  }
  return "";
}

export function PlanBanner({ version }: { version: number }) {
  const [warning, setWarning] = useState("");

  useEffect(() => {
    let stale = false;
    api<Billing>("GET", "/billing/me")
      .then((billing) => !stale && setWarning(billingWarning(billing)))
      .catch(() => {
        // The library shows its own load errors.
      });
    return () => {
      stale = true;
    };
  }, [version]);

  if (!warning) return null;
  return (
    <div role="status" className="mt-4 flex flex-wrap items-center gap-3 rounded-md bg-warning-soft p-3 text-sm text-warning">
      <span>{warning}</span>
      <NextLink href="/settings/billing" className="font-semibold underline">
        Billing
      </NextLink>
    </div>
  );
}
