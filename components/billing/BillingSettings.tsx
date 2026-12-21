"use client";

import NextLink from "next/link";
import { useEffect, useState } from "react";
import { api, toApiError } from "@/lib/api";
import { dollars, plans } from "@/lib/plans";
import type { Billing } from "@/lib/types";
import { primary, secondary } from "../library/ui";
import { billingWarning, formatDate } from "./PlanBanner";
import { PaymentStatus, useCheckout, waitForBilling, type Phase } from "./useCheckout";

const STATUS = {
  trialing: "Trial",
  active: "Active",
  past_due: "Payment overdue",
  paused: "Paused",
  canceled: "Cancelled",
  incomplete: "Payment not completed",
};

function Usage({ label, used, cap }: { label: string; used: number; cap: number | null }) {
  const percent = cap ? Math.min(100, Math.round((used / cap) * 100)) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span>{cap === null ? `${used.toLocaleString()} · no limit` : `${used} of ${cap}`}</span>
      </div>
      {cap !== null && (
        <div
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={cap}
          aria-valuenow={Math.min(used, cap)}
          className="mt-1 h-2 overflow-hidden rounded bg-muted"
        >
          <div className={`h-full ${used >= cap ? "bg-warning-bar" : "bg-link"}`} style={{ width: `${percent}%` }} />
        </div>
      )}
    </div>
  );
}

type Interval = "month" | "year";
type Paid = "pro" | "team";
type Pending = { kind: "change"; plan: Paid; interval: Interval } | { kind: "cancel" } | null;

const paidPlans = plans.filter((p) => p.id !== "free");
const label = (plan: Paid, interval: Interval) => {
  const p = plans.find((x) => x.id === plan)!;
  return `${p.name}, ${interval === "month" ? "monthly" : "yearly"} (${dollars(p.price[interval])}/${interval})`;
};

export function BillingSettings() {
  const [billing, setBilling] = useState<Billing | null>(null);
  const [error, setError] = useState("");
  const [interval, setInterval] = useState<Interval>("month");
  const [showChange, setShowChange] = useState(false);
  const [pending, setPending] = useState<Pending>(null);
  const [working, setWorking] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [doneText, setDoneText] = useState("");
  const checkout = useCheckout(setBilling);

  useEffect(() => {
    api<Billing>("GET", "/billing/me")
      .then(setBilling)
      .catch((err) => setError(toApiError(err).message));
  }, []);

  /** Opens a Paddle customer portal page: payment method, invoices and receipts. */
  async function portal(page: "payment" | "invoices") {
    setError("");
    try {
      const links = await api<{ url: string; updatePaymentMethodUrl: string | null }>("POST", "/billing/portal");
      window.location.assign(page === "payment" ? (links.updatePaymentMethodUrl ?? links.url) : links.url);
    } catch (err) {
      setError(toApiError(err).message);
    }
  }

  /** Changes happen at Paddle; the server updates the plan when Paddle's webhook arrives. */
  async function confirm() {
    if (!pending) return;
    setError("");
    setWorking(true);
    const action = pending;
    try {
      if (action.kind === "change") {
        await api("POST", "/billing/change-plan", { plan: action.plan, interval: action.interval });
      } else {
        await api("POST", "/billing/cancel");
      }
      setPending(null);
      setShowChange(false);
      setPhase("processing");
      const next = await waitForBilling((b) =>
        action.kind === "cancel"
          ? Boolean(b.subscription?.cancelAtPeriodEnd)
          : b.plan.id === action.plan && b.subscription?.interval === action.interval,
      );
      if (!next) return setPhase("slow");
      setBilling(next);
      setDoneText(action.kind === "cancel" ? "Your subscription will end at the close of the period. You keep your plan until then." : `You’re now on ${label(action.plan, action.interval)}.`);
      setPhase("done");
    } catch (err) {
      setError(toApiError(err).message);
    } finally {
      setWorking(false);
    }
  }

  async function resume() {
    setError("");
    setWorking(true);
    try {
      await api("POST", "/billing/resume");
      setPhase("processing");
      const next = await waitForBilling((b) => b.subscription?.cancelAtPeriodEnd === false);
      if (!next) return setPhase("slow");
      setBilling(next);
      setDoneText("Your subscription will keep renewing.");
      setPhase("done");
    } catch (err) {
      setError(toApiError(err).message);
    } finally {
      setWorking(false);
    }
  }

  const subscription = billing?.subscription;
  const warning = billing && billingWarning(billing);

  return (
    <>
      <h1>Billing</h1>
      {error && (
        <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
          {error}
        </p>
      )}
      {!billing && !error && <p role="status">Loading…</p>}
      {warning && <p className="rounded-md bg-warning-soft p-3 text-sm text-warning">{warning}</p>}
      <PaymentStatus phase={checkout.phase === "idle" ? phase : checkout.phase} planName={checkout.planName} doneText={checkout.phase === "idle" ? doneText : undefined} />
      {checkout.error && (
        <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
          {checkout.error}
        </p>
      )}

      {billing && (
        <>
          {billing.staff ? (
            <section className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <h2 className="text-xl">Staff account, full access</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Every limit and feature is unlocked for staff. There is nothing to buy or manage here.
              </p>
            </section>
          ) : (
          <section className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <h2 className="text-xl">{billing.plan.name} plan</h2>
            {billing.viaTeam && <p className="text-sm text-muted-foreground">Through your team.</p>}
            {subscription && (
              <p className="mt-1 text-sm text-muted-foreground">
                {STATUS[subscription.status]}
                {subscription.live && subscription.interval && ` · billed ${subscription.interval}ly`}
                {subscription.live &&
                  subscription.currentPeriodEnd &&
                  ` · ${subscription.cancelAtPeriodEnd ? "ends" : "renews"} ${formatDate(subscription.currentPeriodEnd)}`}
              </p>
            )}
            {subscription?.live ? (
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => setShowChange((v) => !v)} aria-expanded={showChange} disabled={working || subscription.cancelAtPeriodEnd} className={primary}>
                  Change plan
                </button>
                {subscription.cancelAtPeriodEnd ? (
                  <button onClick={resume} disabled={working} className={secondary}>
                    Resume subscription
                  </button>
                ) : (
                  <button onClick={() => setPending({ kind: "cancel" })} disabled={working} className={secondary}>
                    Cancel at period end
                  </button>
                )}
                <button onClick={() => portal("payment")} className={secondary}>
                  Update payment method
                </button>
                <button onClick={() => portal("invoices")} className={secondary}>
                  Invoices and receipts
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div role="group" aria-label="Billing period" className="flex gap-1">
                  {(["month", "year"] as const).map((value) => (
                    <button key={value} onClick={() => setInterval(value)} aria-pressed={interval === value} className={interval === value ? primary : secondary}>
                      {value === "month" ? "Monthly" : "Yearly"}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {paidPlans.map((plan) => (
                    <button key={plan.id} onClick={() => checkout.open(billing, plan.id as Paid, interval)} disabled={checkout.busy} className={plan.id === "pro" ? primary : secondary}>
                      Upgrade to {plan.name} · {dollars(plan.price[interval])}/{interval}
                    </button>
                  ))}
                </div>
                {billing.hasBillingAccount && (
                  <button onClick={() => portal("invoices")} className={secondary}>
                    Invoices and receipts
                  </button>
                )}
              </div>
            )}

            {subscription?.cancelAtPeriodEnd && subscription.currentPeriodEnd && (
              <p className="mt-3 text-sm text-muted-foreground">
                Your subscription ends on {formatDate(subscription.currentPeriodEnd)}. You keep your plan until then; after that you are on Free.
              </p>
            )}

            {showChange && subscription?.live && (
              <div className="mt-4 rounded-md border border-border p-3">
                <h3 className="text-base">Change plan</h3>
                <p className="text-sm text-muted-foreground">The difference for the rest of this period is charged or credited right away.</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {paidPlans.flatMap((plan) =>
                    (["month", "year"] as const)
                      .filter((i) => !(plan.id === subscription.plan && i === subscription.interval))
                      .map((i) => (
                        <li key={`${plan.id}-${i}`}>
                          <button onClick={() => setPending({ kind: "change", plan: plan.id as Paid, interval: i })} className={secondary}>
                            {label(plan.id as Paid, i)}
                          </button>
                        </li>
                      )),
                  )}
                </ul>
              </div>
            )}

            {pending && (
              <div role="alertdialog" aria-label="Confirm" className="mt-4 rounded-md border border-border bg-muted p-3">
                <p className="text-sm">
                  {pending.kind === "cancel"
                    ? `Cancel at the end of this period${subscription?.currentPeriodEnd ? ` (${formatDate(subscription.currentPeriodEnd)})` : ""}? You keep your plan until then and will not be charged again.`
                    : `Switch to ${label(pending.plan, pending.interval)}? The difference for the rest of this period is charged or credited now.`}
                </p>
                <div className="mt-3 flex gap-2">
                  <button onClick={confirm} disabled={working} className={primary}>
                    {working ? "Working…" : pending.kind === "cancel" ? "Yes, cancel at period end" : "Confirm change"}
                  </button>
                  <button onClick={() => setPending(null)} disabled={working} className={secondary}>
                    Keep things as they are
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <NextLink href="/pricing" className={secondary}>
                See plans
              </NextLink>
              {(billing.plan.seats > 1 || billing.viaTeam) && (
                <NextLink href="/settings/team" className={secondary}>
                  Team
                </NextLink>
              )}
            </div>
          </section>
          )}

          <section aria-label="Usage" className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-sm">
            <Usage label="Links" used={billing.usage.links} cap={billing.plan.linkCap} />
            <Usage label="Collections" used={billing.usage.collections} cap={billing.plan.collectionCap} />
          </section>
        </>
      )}
    </>
  );
}
