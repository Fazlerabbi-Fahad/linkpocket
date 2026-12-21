import { initializePaddle, type Paddle } from "@paddle/paddle-js";

// Both are public by design: the client-side token can only open checkouts.
// "sandbox" for testing, "production" for live; switching is only a matter of these two variables.
const ENVIRONMENT = process.env.NEXT_PUBLIC_PADDLE_ENV === "production" ? "production" : "sandbox";
const TOKEN = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;

export const checkoutConfigured = Boolean(TOKEN);

type CheckoutEvent = { name?: string };
const listeners = new Set<(event: CheckoutEvent) => void>();
let instance: Promise<Paddle | undefined> | undefined;

/** Loads Paddle.js once. */
export function loadPaddle() {
  instance ??= initializePaddle({
    environment: ENVIRONMENT,
    token: TOKEN!,
    eventCallback: (event) => listeners.forEach((listener) => listener(event)),
  });
  return instance;
}

/** Subscribes to checkout.completed, checkout.closed and the like. Returns the unsubscribe function. */
export function onCheckoutEvent(listener: (event: CheckoutEvent) => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
