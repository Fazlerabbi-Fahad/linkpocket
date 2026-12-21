"use client";

import NextLink from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { checkoutConfigured, loadPaddle, onCheckoutEvent } from "@/lib/paddle";
import type { Billing } from "@/lib/types";
import { primary } from "../library/ui";

const POLL_MS = 2000;
const MAX_POLLS = 30;

/**
 * Asks the server (GET /api/billing/me) until `done(billing)` is true, or gives up after a minute.
 * The plan changes only when Paddle's webhook reaches the server, so this is the only way to know.
 */
export async function waitForBilling(done: (billing: Billing) => boolean, isStale: () => boolean = () => false): Promise<Billing | null> {
  for (let i = 0; i < MAX_POLLS && !isStale(); i++) {
    const billing = await api<Billing>("GET", "/billing/me").catch(() => null);
    if (billing && done(billing)) return billing;
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
  return null;
}

export type Phase = "idle" | "opening" | "processing" | "done" | "slow";

/** The banner shown while a payment or change is being confirmed. */
export function PaymentStatus({ phase, planName, doneText }: { phase: Phase; planName?: string; doneText?: string }) {
  if (phase === "idle" || phase === "opening") return null;
  return (
    <div role="status" className="mb-4 rounded-md border border-border bg-card p-4 text-sm shadow-sm">
      {phase === "processing" && <p className="font-semibold">Processing your payment…</p>}
      {phase === "processing" && <p className="mt-1 text-muted-foreground">This usually takes a few seconds. Please keep this page open.</p>}
      {phase === "done" && <p className="font-semibold">{doneText ?? `You’re on the ${planName} plan. Thank you!`}</p>}
      {phase === "done" && (
        <NextLink href="/dashboard" className={`${primary} mt-3 inline-block`}>
          Go to your library
        </NextLink>
      )}
      {phase === "slow" && (
        <p>
          This is taking longer than usual. Your payment went through; your plan updates as soon as Paddle confirms it, so check the{" "}
          <NextLink href="/settings/billing" className="text-link underline">
            Billing page
          </NextLink>{" "}
          in a minute.
        </p>
      )}
    </div>
  );
}

/**
 * Paddle's overlay checkout. Opening it, even paying in it, changes nothing here: the plan is
 * activated by the server when Paddle's webhook arrives, and this hook only waits for that.
 */
export function useCheckout(onActive: (billing: Billing) => void) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");
  const [planName, setPlanName] = useState("");
  const wanted = useRef<{ plan: "pro" | "team"; interval: "month" | "year" } | null>(null);
  const alive = useRef(true);
  const callback = useRef(onActive);
  callback.current = onActive;

  useEffect(() => {
    alive.current = true;
    const off = onCheckoutEvent(async (event) => {
      const goal = wanted.current;
      if (!goal) return;
      if (event.name === "checkout.closed") {
        // Closed without paying.
        wanted.current = null;
        return setPhase("idle");
      }
      if (event.name !== "checkout.completed") return;
      // From here the overlay may close itself; that is not a cancellation.
      wanted.current = null;
      (await loadPaddle())?.Checkout.close();
      setPhase("processing");
      const billing = await waitForBilling((b) => Boolean(b.subscription?.live) && b.plan.id === goal.plan, () => !alive.current);
      if (!alive.current) return;
      if (!billing) return setPhase("slow");
      setPlanName(billing.plan.name);
      setPhase("done");
      callback.current(billing);
    });
    return () => {
      alive.current = false;
      off();
    };
  }, []);

  const open = useCallback(async (billing: Billing, plan: "pro" | "team", interval: "month" | "year") => {
    setError("");
    const checkout = billing.checkout;
    const priceId = checkout?.prices[plan][interval];
    if (!checkout) return setError("Checkout is not available for this account.");
    if (!checkoutConfigured) return setError("Checkout is not set up yet: NEXT_PUBLIC_PADDLE_CLIENT_TOKEN is missing.");
    if (!priceId) return setError("This plan has no Paddle price configured yet.");
    setPhase("opening");
    try {
      const paddle = await loadPaddle();
      if (!paddle) throw new Error("Paddle.js did not load");
      wanted.current = { plan, interval };
      paddle.Checkout.open({
        items: [{ priceId, quantity: 1 }],
        customer: { email: checkout.email },
        // The server reads this back from the webhook to know whose plan to change.
        customData: { userId: checkout.userId, ...(plan === "team" && checkout.teamId ? { teamId: checkout.teamId } : {}) },
        settings: { displayMode: "overlay" },
      });
    } catch (err) {
      wanted.current = null;
      setPhase("idle");
      setError("Could not open the checkout. Try again.");
    }
  }, []);

  return { open, phase, setPhase, error, planName, busy: phase === "opening" || phase === "processing" };
}
