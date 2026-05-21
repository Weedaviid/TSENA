"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthSession } from "./useAuthSession";

export function useProtectedRoute(redirectTo = "/login") {
  const router = useRouter();
  const pathname = usePathname();
  const auth = useAuthSession();

  useEffect(() => {
    if (!auth.loading && !auth.isAuthenticated) {
      const nextUrl = `${redirectTo}?redirect=${encodeURIComponent(pathname || "/")}`;
      router.replace(nextUrl);
    }
  }, [auth.isAuthenticated, auth.loading, pathname, redirectTo, router]);

  return auth;
}