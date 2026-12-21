import "server-only";
import { cookies } from "next/headers";
import type { User } from "./types";

const apiUrl = process.env.API_URL ?? "http://localhost:4000";

/** The signed-in user, or null. The API is the only thing that validates the token. */
export async function getUser(): Promise<User | null> {
  const token = (await cookies()).get("lp_token");
  if (!token) return null;

  const res = await fetch(`${apiUrl}/api/auth/me`, {
    headers: { Cookie: `${token.name}=${token.value}` },
    cache: "no-store",
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`Could not load the session (API responded ${res.status})`);
  return (await res.json()).user;
}
