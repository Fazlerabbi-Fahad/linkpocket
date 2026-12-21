import type { Platform } from "@linkpocket/shared";

export type Theme = "light" | "dark" | "system";
export type Role = "user" | "moderator" | "admin" | "superadmin";

export type User = {
  preferences: { theme: Theme | null };
  id: string;
  email: string;
  name: string;
  role: Role;
  plan: "free" | "pro" | "team";
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Collection = {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  parentId: string | null;
  position: number;
  isDefault: boolean;
  type: "folder" | "project";
  projectStatus: "active" | "paused" | "done";
  linkCount: number;
};

export const LINK_STATUSES = ["unread", "read", "archived"] as const;
export type LinkStatus = (typeof LINK_STATUSES)[number];

export type Kind = "link" | "ai_conversation" | "ai_output";
export const PURPOSES = ["research", "coding", "writing", "design", "planning", "other"] as const;
export const WORK_STATUSES = ["open", "follow_up", "done"] as const;

export type AiDetails = {
  platform: Platform;
  purpose: (typeof PURPOSES)[number];
  workStatus: (typeof WORK_STATUSES)[number];
  summary: string;
  content: string;
  sourceConversationId: string | null;
};

export type Prompt = {
  id: string;
  title: string;
  body: string;
  variables: string[];
  tags: string[];
  platformHint: Platform;
  collectionId: string | null;
  isFavorite: boolean;
  useCount: number;
  lastUsedAt: string | null;
  createdAt: string;
};

export type PromptPage = { items: Prompt[]; page: number; total: number; totalPages: number };

export type TimelineEntry =
  | { kind: Kind; date: string; link: Link }
  | { kind: "prompt"; date: string; prompt: Prompt };

export type TimelinePage = { project?: Collection; items: TimelineEntry[]; nextCursor: string | null };

export type Link = {
  id: string;
  kind: Kind;
  ai: AiDetails | null;
  url: string;
  title: string;
  description: string;
  faviconUrl: string;
  previewImage: string;
  notes: string;
  tags: string[];
  readLater: boolean;
  readProgress: number;
  lastReadAt: string | null;
  collectionId: string;
  isFavorite: boolean;
  status: LinkStatus;
  createdAt: string;
};

export type LinkPage = { items: Link[]; page: number; total: number; totalPages: number };

export type TagCount = { name: string; count: number };

export type Article = {
  status: "pending" | "ok" | "failed";
  contentHtml: string;
  wordCount: number;
  readingTimeMinutes: number;
  author: string;
  siteName: string;
};

export type QueuePage = {
  items: (Link & { extractStatus: Article["status"] | null; readingTimeMinutes: number })[];
  page: number;
  total: number;
  totalPages: number;
  unreadCount: number;
};

export type ImportSource = "bookmarks" | "pocket" | "raindrop" | "csv" | "linkpocket";

export type ImportJob = {
  id: string;
  source: ImportSource;
  fileName: string;
  status: "pending" | "running" | "done" | "failed" | "cancelled";
  totals: { found: number; processed: number; imported: number; duplicates: number; invalid: number; overLimit: number; prompts: number };
  errors: { row: number; url: string; reason: string }[];
  createdAt: string;
};

export type ImportPreview = {
  source: ImportSource;
  links: number;
  prompts: number;
  collections: number;
  invalid: number;
  duplicates: number;
  room: number | null;
};

export type Plan = {
  id: "free" | "pro" | "team";
  name: string;
  price: { month: number; year: number };
  linkCap: number | null;
  collectionCap: number | null;
  importMaxMb: number;
  seats: number;
  promptCap: number | null;
  features: { readLater: boolean; fullTextSearch: boolean; aiWorkspace: boolean };
};

export type Billing = {
  plan: Plan;
  subscription: {
    interval: "month" | "year" | null;
    plan: "free" | "pro" | "team";
    status: "trialing" | "active" | "past_due" | "paused" | "canceled" | "incomplete";
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
    live: boolean;
  } | null;
  hasBillingAccount: boolean;
  /** What the checkout overlay needs. Null for staff, who never see checkout. */
  checkout: {
    userId: string;
    email: string;
    teamId: string | null;
    prices: Record<"pro" | "team", Record<"month" | "year", string | undefined>>;
  } | null;
  graceEndsAt: string | null;
  /** Staff have full access without a subscription. */
  staff: boolean;
  viaTeam: boolean;
  usage: { links: number; collections: number };
};

type Person = { id: string; name: string; email: string };

export type Team = {
  name: string;
  seats: number;
  usedSeats: number;
  isOwner: boolean;
  owner: Person;
  members: Person[];
  invites: { id: string; email: string }[];
};

export type AdminUser = Person & {
  role: Role;
  plan: "free" | "pro" | "team";
  status: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  country: string | null;
  linkCount: number;
  lastLoginAt: string | null;
  createdAt: string;
  suspended: boolean;
  emailVerified: boolean;
  canSuspend: boolean;
};

export type AdminUserPage = {
  items: AdminUser[];
  page: number;
  total: number;
  totalPages: number;
  countries: string[];
};

type DayCount = { date: string; count: number };

export type AdminStats = {
  generatedAt: string;
  totals: { users: number; verified: number; links: number; countries: number; paidUsers: number };
  logins: { today: number; last7Days: number; last30Days: number };
  /** Cents. Not sent to moderators. */
  revenue?: { currency: string; total: number; thisMonth: number };
  series: { signups: DayCount[]; logins: DayCount[]; links: DayCount[] };
  countries: { country: string; count: number }[];
  plans: { free: number; pro: number; team: number };
};

export type StaffMember = Person & {
  role: Role;
  createdBy: { name: string; email: string } | null;
  since: string;
  lastLoginAt: string | null;
  suspended: boolean;
  canChangeRole: boolean;
  canRemove: boolean;
};

export type LoginRow = {
  id: string;
  name: string | null;
  email: string | null;
  success: boolean;
  reason: string | null;
  ip: string | null;
  country: string | null;
  userAgent: string | null;
  createdAt: string;
};

export type AuditEntry = {
  id: string;
  actor: string;
  action: "role.change" | "staff.create" | "user.suspend" | "user.unsuspend";
  target: string;
  details: Record<string, unknown>;
  ip: string | null;
  createdAt: string;
};

export type Paged<T> = { items: T[]; page: number; total: number; totalPages: number };

export type ConnectedExtension = { id: string; name: string; createdAt: string; lastUsedAt: string | null };
