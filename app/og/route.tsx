import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const dynamic = "force-static";

/** The 1200x630 image shown when a page is shared (Open Graph and Twitter cards). */
export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg, #312e81 0%, #4f46e5 55%, #6366f1 100%)", color: "#ffffff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", color: "#4f46e5", fontSize: 44, fontWeight: 700 }}>L</div>
          <div style={{ fontSize: 48, fontWeight: 700 }}>{SITE_NAME}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05 }}>{SITE_TAGLINE}</div>
          <div style={{ marginTop: 28, fontSize: 34, opacity: 0.9 }}>Save links and AI chats from ChatGPT, Claude, Gemini and Perplexity.</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
