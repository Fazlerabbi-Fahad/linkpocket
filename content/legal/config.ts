/**
 * FILL THESE IN. They are inserted wherever the legal pages (terms.md, privacy.md, refund-policy.md) say {{name}}.
 * Anything still in [BRACKETS] is a placeholder; the build prints a warning for each one that is left.
 */
export const LEGAL = {
  companyName: "[YOUR COMPANY OR OWNER NAME]",
  contactEmail: "[YOUR CONTACT EMAIL]",
  country: "[YOUR COUNTRY]",
  address: "[YOUR BUSINESS ADDRESS]",
  governingLaw: "[GOVERNING LAW, e.g. the laws of your country]",
  // Who takes the payment. Checkout is Paddle (Merchant of Record), see PADDLE_SETUP.md.
  paymentProvider: "Paddle",
  // Days after the first payment in which a refund can be requested (see refund-policy.md).
  refundDays: "14",
  effectiveDate: "[EFFECTIVE DATE]",
} as const;

export type LegalKey = keyof typeof LEGAL;

export const isPlaceholder = (value: string) => value.startsWith("[");
export const unfilledPlaceholders = () => (Object.keys(LEGAL) as LegalKey[]).filter((k) => isPlaceholder(LEGAL[k]));
