import { PLAN_IDS, PUBLIC_PLANS, type PlanId } from "@linkpocket/shared";
import type { Plan } from "./types";

/** The plans as the website shows them. The numbers live in @linkpocket/shared, nowhere else. */
export const plans: Plan[] = PLAN_IDS.map((id: PlanId) => {
  const p = PUBLIC_PLANS[id];
  const cap = (n: number) => (n === Infinity ? null : n);
  return { id, name: p.name, price: p.price, linkCap: cap(p.linkCap), collectionCap: cap(p.collectionCap), importMaxMb: p.importMaxMb, seats: p.seats, promptCap: cap(p.promptCap), features: p.features };
});

export const dollars = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).replace(".00", "");

/** The bullet list for a plan card, and for llms.txt. */
export const planFeatures = (p: Plan) => [
  p.linkCap === null ? "Unlimited links" : `${p.linkCap} links`,
  p.collectionCap === null ? "Unlimited collections" : `${p.collectionCap} collections`,
  `Import files up to ${p.importMaxMb} MB`,
  ...(p.features.aiWorkspace ? [`AI Workspace with ${p.promptCap === null ? "unlimited" : p.promptCap} prompts`] : []),
  ...(p.features.fullTextSearch ? ["Full-text search"] : []),
  ...(p.features.readLater ? ["Read later with reader view"] : []),
  ...(p.seats > 1 ? [`${p.seats} seats, including you`] : []),
];
