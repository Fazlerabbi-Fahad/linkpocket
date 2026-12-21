"use client";

import NextLink from "next/link";
import { useEffect, useState } from "react";
import { primary, secondary } from "../library/styles";

/** Log in / Get started for visitors, "Open app" for people who are already signed in. The page itself stays static. */
export function HeaderAuth() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    // Plain fetch: the app's api() helper would send a signed-out visitor to the login page.
    fetch("/api/auth/me")
      .then((res) => setSignedIn(res.ok))
      .catch(() => {});
  }, []);

  if (signedIn) {
    return (
      <NextLink href="/dashboard" className={`${primary} whitespace-nowrap`}>
        Open app
      </NextLink>
    );
  }
  return (
    <>
      <NextLink href="/login" className={`${secondary} whitespace-nowrap`}>
        Log in
      </NextLink>
      <NextLink href="/register" className={`${primary} hidden whitespace-nowrap sm:inline-block`}>
        Get started free
      </NextLink>
    </>
  );
}
