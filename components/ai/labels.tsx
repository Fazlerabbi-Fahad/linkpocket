import { detectPlatform, type Platform } from "@linkpocket/shared";
import type { Kind, Link } from "@/lib/types";

export const PLATFORM_NAMES: Record<Platform, string> = {
  chatgpt: "ChatGPT",
  claude: "Claude",
  gemini: "Gemini",
  perplexity: "Perplexity",
  other: "Other",
};

const COLOURS: Record<Platform, string> = {
  chatgpt: "bg-badge-chatgpt text-badge-chatgpt-foreground",
  claude: "bg-badge-claude text-badge-claude-foreground",
  gemini: "bg-badge-gemini text-badge-gemini-foreground",
  perplexity: "bg-badge-perplexity text-badge-perplexity-foreground",
  other: "bg-muted-strong text-foreground",
};

export const KIND_NAMES: Record<Kind | "prompt", string> = {
  link: "Link",
  ai_conversation: "Conversation",
  ai_output: "Output",
  prompt: "Prompt",
};

export const words = (value: string) => value.replace("_", " ").replace(/^./, (c) => c.toUpperCase());

export function PlatformBadge({ platform }: { platform: Platform }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${COLOURS[platform]}`}>{PLATFORM_NAMES[platform]}</span>;
}

/** Only ordinary web pages can be fetched for the reader. */
export const isReadable = (link: Link) => link.kind === "link" && detectPlatform(link.url) === "other";
