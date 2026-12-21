import NextLink from "next/link";

export function Logo() {
  return (
    <NextLink href="/" className="flex items-center gap-2 text-lg font-bold text-foreground" aria-label="LinkPocket home">
      <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#4f46e5" />
        <path d="M18 20h28a2 2 0 0 1 2 2v10a16 16 0 0 1-32 0V22a2 2 0 0 1 2-2z" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
        <path d="M25 30l7 7 7-7" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      LinkPocket
    </NextLink>
  );
}
