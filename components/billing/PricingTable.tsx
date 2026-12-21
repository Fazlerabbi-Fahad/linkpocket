"use client";

import NextLink from "next/link";
import { useEffect, useState } from "react";
import { dollars, planFeatures } from "@/lib/plans";
import type { Billing, Plan } from "@/lib/types";
import { primary, secondary } from "../library/ui";
import { PaymentStatus, useCheckout } from "./useCheckout";

/**
 * Plan cards. They render on the server for everyone (so search engines see them), with sign-up links;
 * a signed-in visitor then gets upgrade buttons instead.
 */
export function PricingTable({ plans }: { plans: Plan[] }) {
  const [interval, setInterval] = useState<"month" | "year">("month");
  const [billing, setBilling] = useState<Billing | null>(null);
  const checkout = useCheckout(setBilling);
  const { error, busy } = checkout;

  useEffect(() => {
    // Plain fetch: a signed-out visitor on a public page must not be sent to the login page.
    fetch("/api/billing/me")
      .then((res) => (res.ok ? (res.json() as Promise<Billing>) : null))
      .then(setBilling)
      .catch(() => {});
  }, []);

  function action(plan: Plan) {
    const style = `${plan.id === "pro" ? primary : secondary} mt-5 block w-full text-center`;
    if (!billing) {
      return (
        <NextLink href="/register" className={style}>
          {plan.id === "free" ? "Get started free" : `Start with ${plan.name}`}
        </NextLink>
      );
    }
    // Staff have everything already; there is nothing to buy.
    if (billing.staff) return plan.id === "team" ? <p className="mt-5 py-2 text-center text-sm font-semibold">Staff account, full access</p> : null;
    if (billing.plan.id === plan.id) return <p className="mt-5 py-2 text-center text-sm font-semibold">Your current plan</p>;
    if (plan.id === "free") return null;
    // An existing subscription is changed (prorated) on the Billing page, never paid for twice.
    return billing.subscription?.live ? (
      <NextLink href="/settings/billing" className={`${secondary} mt-5 block w-full text-center`}>
        Change plan in Billing
      </NextLink>
    ) : (
      <button onClick={() => checkout.open(billing, plan.id as "pro" | "team", interval)} disabled={busy} className={`${primary} mt-5 w-full`}>
        Upgrade to {plan.name}
      </button>
    );
  }

  return (
    <div>
      <div role="group" aria-label="Billing period" className="mb-6 flex justify-center gap-1">
        {(["month", "year"] as const).map((value) => (
          <button key={value} onClick={() => setInterval(value)} aria-pressed={interval === value} className={interval === value ? primary : secondary}>
            {value === "month" ? "Monthly" : "Yearly"}
          </button>
        ))}
      </div>

      <PaymentStatus phase={checkout.phase} planName={checkout.planName} />
      {error && (
        <p role="alert" className="mb-4 rounded-md bg-danger-soft p-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <section
            key={plan.id}
            aria-label={`${plan.name} plan`}
            className={`flex flex-col rounded-xl border bg-card p-6 shadow-sm ${plan.id === "pro" ? "border-primary ring-1 ring-primary" : "border-border"}`}
          >
            <h3 className="text-xl">{plan.name}</h3>
            {plan.id === "pro" && <p className="text-sm font-medium text-link">Most popular</p>}
            <p className="mt-2">
              <span className="text-h1 font-bold">{dollars(plan.price[interval])}</span>
              <span className="text-muted-foreground"> / {interval}</span>
            </p>
            {interval === "year" && plan.price.year > 0 && (
              <p className="text-sm text-muted-foreground">{dollars(plan.price.month * 12 - plan.price.year)} less than paying monthly</p>
            )}
            <ul className="mt-4 grow space-y-2 text-sm">
              {planFeatures(plan).map((feature) => (
                <li key={feature}>
                  <span aria-hidden="true">✓ </span>
                  {feature}
                </li>
              ))}
            </ul>
            {action(plan)}
          </section>
        ))}
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Prices in US dollars. Cancel any time. By subscribing you agree to the{" "}
        <NextLink href="/terms" className="text-link underline">Terms of Service</NextLink>, the{" "}
        <NextLink href="/privacy" className="text-link underline">Privacy Policy</NextLink> and the{" "}
        <NextLink href="/refund-policy" className="text-link underline">Refund Policy</NextLink>.
      </p>
    </div>
  );
}
