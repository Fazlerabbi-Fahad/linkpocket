const regions = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;

export function countryName(code: string | null) {
  if (!code) return "Unknown";
  try {
    return regions?.of(code) ?? code;
  } catch {
    return code;
  }
}

/** The flag emoji for a two-letter country code. Some systems draw the letters instead; the code is always shown too. */
export const flag = (code: string | null) =>
  code && /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : "🌐";

export const money = (cents: number, currency = "usd") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);

export const formatDateTime = (value: string | null) =>
  value ? new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "Never";

export const ROLE_LABEL = { user: "User", moderator: "Moderator", admin: "Admin", superadmin: "Super admin" } as const;
