import { NextResponse, type NextRequest } from "next/server";

const apiUrl = process.env.API_URL ?? "http://localhost:4000";

/**
 * Signed-in people who open "/" go straight to their library. The landing page itself stays
 * static (and fast) for everyone else: this only runs when there is a session cookie, and it asks the API
 * whether the session is real, so an old cookie still shows the landing page.
 */
export async function proxy(request: NextRequest) {
  const token = request.cookies.get("lp_token");
  if (!token) return NextResponse.next();
  try {
    const res = await fetch(`${apiUrl}/api/auth/me`, {
      headers: { Cookie: `${token.name}=${token.value}` },
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (res.ok) return NextResponse.redirect(new URL("/dashboard", request.url));
  } catch {
    // The API is unreachable: show the landing page rather than an error.
  }
  return NextResponse.next();
}

export const config = { matcher: "/" };
